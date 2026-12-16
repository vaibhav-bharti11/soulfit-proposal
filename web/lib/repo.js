import prisma from './db';
import { deliveryFor, DELIVERY_THRESHOLD, DELIVERY_FEE } from './products';
import { discountFor, publicPrices, stateOf, stateMessage, OfferError } from './offers';

/**
 * Short-lived cache for catalogue reads. Every page needs the catalogue for the
 * cart, and a hosted database round trip per render is wasted work. Content
 * blocks are never cached, and any admin write busts this immediately.
 */
const CACHE_TTL_MS = 20000;
const cache = { catalogue: null, catalogueAt: 0, products: null, productsAt: 0, prices: null, pricesAt: 0 };

export function bustCatalogueCache() {
  cache.catalogue = null;
  cache.catalogueAt = 0;
  cache.products = null;
  cache.productsAt = 0;
  cache.prices = null;
  cache.pricesAt = 0;
}

const productInclude = {
  sections: { orderBy: { position: 'asc' } },
  facts: { orderBy: { position: 'asc' } }
};

function shapeProduct(row) {
  const tabs = { origin: [], kitchen: [], storage: [] };
  for (const section of row.sections) {
    if (!tabs[section.key]) tabs[section.key] = [];
    tabs[section.key].push(section.body);
  }
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    local: row.localName,
    latin: row.latin,
    kind: row.kind,
    weight: row.weightLabel,
    price: row.price,
    stock: row.stock,
    image: row.imagePath,
    imageAlt: row.imageAlt,
    tagline: row.tagline,
    summary: row.summary,
    tabs,
    nutrition: row.facts.map((fact) => [fact.label, fact.value])
  };
}

export async function listProducts() {
  if (cache.products && Date.now() - cache.productsAt < CACHE_TTL_MS) return cache.products;
  const rows = await prisma.product.findMany({
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
    include: productInclude
  });
  const shaped = rows.map(shapeProduct);
  cache.products = shaped;
  cache.productsAt = Date.now();
  return shaped;
}

export async function getProduct(slug) {
  const products = await listProducts();
  return products.find((item) => item.slug === String(slug)) || null;
}

export async function relatedTo(slug) {
  const products = await listProducts();
  return products.filter((item) => item.slug !== String(slug)).slice(0, 3);
}

/** Just what the browser cart needs, so the client never holds editorial copy. */
export async function listCatalogue() {
  if (cache.catalogue && Date.now() - cache.catalogueAt < CACHE_TTL_MS) return cache.catalogue;
  const rows = await prisma.product.findMany({
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
    select: {
      slug: true,
      name: true,
      price: true,
      weightLabel: true,
      stock: true,
      imagePath: true,
      kind: true,
      tagline: true
    }
  });
  const priced = await pricesFor(rows);
  const shaped = rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    price: row.price,
    offerPrice: priced[row.slug] ? priced[row.slug].price : null,
    offerName: priced[row.slug] ? priced[row.slug].name : '',
    offerLabel: priced[row.slug] ? priced[row.slug].label : '',
    weight: row.weightLabel,
    stock: row.stock,
    image: row.imagePath,
    kind: row.kind,
    tagline: row.tagline
  }));
  cache.catalogue = shaped;
  cache.catalogueAt = Date.now();
  return shaped;
}

/** Best live automatic price per product, cached with the catalogue. */
export async function pricesFor(rows) {
  if (cache.prices && Date.now() - cache.pricesAt < CACHE_TTL_MS) return cache.prices;
  const priced = await publicPrices(rows);
  cache.prices = priced;
  cache.pricesAt = Date.now();
  return priced;
}

export async function listPricedProducts() {
  const products = await listProducts();
  const priced = await pricesFor(products);
  return products.map((product) => ({
    ...product,
    offer: priced[product.slug] || null
  }));
}

export async function getPricedProduct(slug) {
  const products = await listPricedProducts();
  return products.find((item) => item.slug === String(slug)) || null;
}

export async function updateProduct(slug, patch) {
  const row = await prisma.product.update({ where: { slug: String(slug) }, data: patch });
  bustCatalogueCache();
  return row;
}

/* ------------------------------- orders ------------------------------- */

function shapeOrder(row) {
  return {
    number: row.number,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    status: row.status,
    customer: { name: row.customerName, phone: row.customerPhone, email: row.customerEmail },
    address: {
      line1: row.addressLine1,
      line2: row.addressLine2 || '',
      city: row.city,
      state: row.state,
      pin: row.postalCode
    },
    notes: row.notes || '',
    items: row.items.map((item) => ({
      slug: item.slug,
      name: item.name,
      weight: item.weightLabel,
      price: item.unitPrice,
      qty: item.quantity
    })),
    subtotal: row.subtotal,
    delivery: row.deliveryFee,
    discount: row.discount || 0,
    offer: row.offerName ? { name: row.offerName, code: row.offerCode || '' } : null,
    total: row.total,
    events: (row.events || []).map((event) => ({
      status: event.status,
      note: event.note || '',
      at: event.createdAt.toISOString()
    }))
  };
}

const orderInclude = {
  items: true,
  events: { orderBy: { createdAt: 'asc' } }
};

export async function listOrders() {
  const rows = await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, include: orderInclude });
  return rows.map(shapeOrder);
}

export async function getOrder(number) {
  const row = await prisma.order.findUnique({
    where: { number: String(number).toUpperCase() },
    include: orderInclude
  });
  return row ? shapeOrder(row) : null;
}

function dayStamp(date) {
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

async function nextSequence(tx, day) {
  const rows = await tx.$queryRaw`
    INSERT INTO "OrderCounter" ("day", "seq") VALUES (${day}, 1)
    ON CONFLICT ("day") DO UPDATE SET "seq" = "OrderCounter"."seq" + 1
    RETURNING "seq"`;
  return Number(rows[0].seq);
}

/**
 * Re-price the client cart against the database, then write the order, its
 * items, its first event and the stock movement in one transaction.
 */
export async function priceItems(items) {
  const wanted = Array.isArray(items) ? items : [];
  const slugs = [...new Set(wanted.map((raw) => String(raw && raw.slug)).filter(Boolean))];
  if (!slugs.length) return { error: 'Your cart is empty.' };

  const rows = await prisma.product.findMany({ where: { slug: { in: slugs } } });
  const bySlug = new Map(rows.map((row) => [row.slug, row]));

  const lines = [];
  for (const raw of wanted) {
    const product = bySlug.get(String(raw && raw.slug));
    const qty = Math.max(0, Math.min(20, parseInt(raw && raw.qty, 10) || 0));
    if (!product || qty < 1) continue;
    if (product.stock < qty) {
      return { error: `${product.name} has only ${product.stock} in stock.` };
    }
    lines.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      weight: product.weightLabel,
      price: product.price,
      qty
    });
  }

  if (!lines.length) return { error: 'Your cart is empty.' };

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const config = await getSiteConfig();
  const delivery = subtotal >= config.deliveryThreshold ? 0 : config.deliveryFee;
  return { lines, subtotal, delivery, total: subtotal + delivery };
}

/**
 * Write the order, its items, its first event, the stock movement and the offer
 * redemption in one transaction. The offer is re-read and the discount is
 * recomputed here from the stored offer, never taken from the browser.
 */
export async function createOrder(record) {
  const placed = await prisma.$transaction(
    async (tx) => {
    const now = new Date();
    const seq = await nextSequence(tx, dayStamp(now));
    const number = `SF-${dayStamp(now)}-${String(seq).padStart(4, '0')}`;

    for (const line of record.items) {
      const moved = await tx.product.updateMany({
        where: { id: line.productId, stock: { gte: line.qty } },
        data: { stock: { decrement: line.qty } }
      });
      if (moved.count === 0) {
        throw new Error(`${line.name} ran out while the order was being placed.`);
      }
    }

    const subtotal = record.items.reduce((sum, line) => sum + line.price * line.qty, 0);
    const config = await getSiteConfig();
    // Free delivery reads the goods subtotal before any discount.
    const delivery = subtotal >= config.deliveryThreshold ? 0 : config.deliveryFee;

    let offer = null;
    let discount = 0;
    const wanted = String(record.code || '').trim();

    if (wanted) {
      offer = await tx.offer.findFirst({
        where: { code: { equals: wanted, mode: 'insensitive' } },
        include: { products: true }
      });
      if (!offer) throw new OfferError('We do not recognise that code.');
      // One lock per offer, so two checkouts cannot both take the last use.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${offer.id}))`;
      const used = await tx.order.count({ where: { offerId: offer.id } });
      const state = stateOf(offer, used, now);
      if (state !== 'active') throw new OfferError(stateMessage(state));
      if (subtotal < offer.minSubtotal) {
        throw new OfferError(`Spend ₹${offer.minSubtotal} to use ${offer.code}.`);
      }
      if (offer.perPhoneOnce) {
        const mine = await tx.order.count({
          where: { offerId: offer.id, customerPhone: String(record.customer.phone) }
        });
        if (mine > 0) throw new OfferError('That code has already been used with this phone number.');
      }
      discount = discountFor(offer, record.items);
      if (discount <= 0) throw new OfferError('That code does not apply to anything in your cart.');
    } else {
      const automatic = await tx.offer.findMany({ where: { disabled: false, code: null }, include: { products: true } });
      let best = null;
      for (const candidate of automatic) {
        const used = await tx.order.count({ where: { offerId: candidate.id } });
        if (stateOf(candidate, used, now) !== 'active') continue;
        if (subtotal < candidate.minSubtotal) continue;
        const value = discountFor(candidate, record.items);
        if (value > discount) {
          discount = value;
          best = candidate;
        }
      }
      if (best) {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${best.id}))`;
        const used = await tx.order.count({ where: { offerId: best.id } });
        if (best.usageCap != null && used >= best.usageCap) {
          offer = null;
          discount = 0;
        } else {
          offer = best;
        }
      }
    }

    discount = Math.max(0, Math.min(discount, subtotal));
    const total = subtotal - discount + delivery;

    const row = await tx.order.create({
      data: {
        number,
        status: 'new',
        customerName: record.customer.name,
        customerEmail: record.customer.email,
        customerPhone: record.customer.phone,
        addressLine1: record.address.line1,
        addressLine2: record.address.line2 || null,
        city: record.address.city,
        state: record.address.state,
        postalCode: record.address.pin,
        notes: record.notes || null,
        subtotal,
        deliveryFee: delivery,
        discount,
        total,
        offerId: offer ? offer.id : null,
        offerName: offer ? offer.name : null,
        offerCode: offer ? offer.code : null,
        items: {
          create: record.items.map((line) => ({
            productId: line.productId,
            slug: line.slug,
            name: line.name,
            weightLabel: line.weight,
            unitPrice: line.price,
            quantity: line.qty,
            lineTotal: line.price * line.qty
          }))
        },
        events: {
          create: {
            status: 'new',
            note: offer ? `Order placed on the site with ${offer.name}` : 'Order placed on the site'
          }
        }
      },
      include: orderInclude
    });

    return shapeOrder(row);
    },
    { maxWait: 15000, timeout: 20000 }
  );
  // Stock moved and an offer may have been used, so cached reads are stale.
  bustCatalogueCache();
  return placed;
}

export async function updateOrderStatus(number, status, note) {
  const existing = await prisma.order.findUnique({ where: { number: String(number).toUpperCase() } });
  if (!existing) return null;
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: existing.id },
      data: {
        status,
        events: { create: { status, note: note || null } }
      },
      include: orderInclude
    });
    return updated;
  });
  return shapeOrder(row);
}

/* ------------------------------ messages ------------------------------ */

function shapeMessage(row) {
  return {
    id: row.reference,
    rowId: row.id,
    createdAt: row.createdAt.toISOString(),
    read: Boolean(row.readAt),
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.body
  };
}

export async function listMessages() {
  const rows = await prisma.message.findMany({ orderBy: { createdAt: 'desc' } });
  return rows.map(shapeMessage);
}

export async function createMessage(record) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const day = `MSG-${dayStamp(now)}`;
    const seq = await nextSequence(tx, day);
    const row = await tx.message.create({
      data: {
        reference: `${day}-${String(seq).padStart(3, '0')}`,
        name: record.name,
        email: record.email,
        subject: record.subject,
        body: record.message
      }
    });
    return shapeMessage(row);
  });
}

export async function markMessageRead(reference, read = true) {
  const row = await prisma.message.update({
    where: { reference: String(reference) },
    data: { readAt: read ? new Date() : null }
  });
  return shapeMessage(row);
}

/* ------------------------------- content ------------------------------ */

export async function getPageBlocks(pageKey) {
  const page = await prisma.pageContent.findUnique({
    where: { pageKey: String(pageKey) },
    include: { blocks: { orderBy: { position: 'asc' } } }
  });
  if (!page) return { pageKey, label: pageKey, blocks: {} };
  const blocks = {};
  for (const block of page.blocks) blocks[block.key] = block.value;
  return { pageKey: page.pageKey, label: page.label, blocks };
}

export async function setBlock(pageKey, key, value, kind = 'text') {
  bustCatalogueCache();
  const page = await prisma.pageContent.upsert({
    where: { pageKey: String(pageKey) },
    update: {},
    create: { pageKey: String(pageKey), label: String(pageKey) }
  });
  const block = await prisma.contentBlock.upsert({
    where: { pageContentId_key: { pageContentId: page.id, key: String(key) } },
    update: { value: String(value), kind },
    create: { pageContentId: page.id, key: String(key), value: String(value), kind }
  });
  return block;
}

export async function listPages() {
  const pages = await prisma.pageContent.findMany({
    orderBy: { pageKey: 'asc' },
    include: { blocks: { orderBy: { position: 'asc' } } }
  });
  return pages.map((page) => ({
    pageKey: page.pageKey,
    label: page.label,
    updatedAt: page.updatedAt.toISOString(),
    blocks: page.blocks.map((block) => ({ key: block.key, value: block.value, kind: block.kind }))
  }));
}

/* ------------------------------- journal ------------------------------ */

function shapeArticle(row) {
  return {
    slug: row.slug,
    title: row.title,
    dek: row.dek,
    date: row.publishedAt.toISOString().slice(0, 10),
    reading: row.readingTime,
    image: row.imagePath,
    imageAlt: row.imageAlt,
    body: row.blocks.map((block) => ({ type: block.type, text: block.text }))
  };
}

export async function listArticles() {
  const rows = await prisma.journalArticle.findMany({
    orderBy: [{ publishedAt: 'desc' }],
    include: { blocks: { orderBy: { position: 'asc' } } }
  });
  return rows.map(shapeArticle);
}

export async function getArticle(slug) {
  const row = await prisma.journalArticle.findUnique({
    where: { slug: String(slug) },
    include: { blocks: { orderBy: { position: 'asc' } } }
  });
  return row ? shapeArticle(row) : null;
}

/* ------------------------------- settings ----------------------------- */

export async function getSetting(key, fallback = null) {
  const row = await prisma.siteSetting.findUnique({ where: { key: String(key) } });
  return row ? row.value : fallback;
}

export async function setSetting(key, value) {
  const row = await prisma.siteSetting.upsert({
    where: { key: String(key) },
    update: { value: String(value) },
    create: { key: String(key), value: String(value) }
  });
  return row;
}

export { DELIVERY_THRESHOLD, DELIVERY_FEE, deliveryFor };

/* -------------------------------- media ------------------------------- */

export async function listMedia() {
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } });
  return rows.map((row) => ({
    id: row.id, path: row.path, bucket: row.bucket, mimeType: row.mimeType, bytes: row.bytes,
    width: row.width, height: row.height, alt: row.alt || '', createdAt: row.createdAt.toISOString()
  }));
}

export async function recordMedia(data) {
  const row = await prisma.mediaAsset.upsert({
    where: { path: data.path },
    update: { mimeType: data.mimeType, bytes: data.bytes, width: data.width, height: data.height, alt: data.alt },
    create: data
  });
  return {
    id: row.id, path: row.path, bucket: row.bucket, mimeType: row.mimeType, bytes: row.bytes,
    width: row.width, height: row.height, alt: row.alt || '', createdAt: row.createdAt.toISOString()
  };
}

export async function removeMedia(path) {
  await prisma.mediaAsset.deleteMany({ where: { path: String(path) } });
  return true;
}

export async function updateMediaAlt(path, alt) {
  await prisma.mediaAsset.update({ where: { path: String(path) }, data: { alt: String(alt) } });
  return true;
}

export async function mediaUsage(path) {
  const blocks = await prisma.contentBlock.count({ where: { kind: 'image', value: String(path) } });
  const products = await prisma.product.count({ where: { imagePath: String(path) } });
  const articles = await prisma.journalArticle.count({ where: { imagePath: String(path) } });
  return blocks + products + articles;
}

/* ---------------------------- navigation ------------------------------ */

export async function listNav(area) {
  const rows = await prisma.navItem.findMany({
    where: area ? { area: String(area) } : {},
    orderBy: [{ area: 'asc' }, { column: 'asc' }, { position: 'asc' }]
  });
  return rows.map((row) => ({ id: row.id, area: row.area, column: row.column, label: row.label, href: row.href, position: row.position }));
}

export async function listNavGrouped() {
  const items = await listNav();
  const grouped = { header: {}, footer: {} };
  for (const item of items) {
    grouped[item.area] = grouped[item.area] || {};
    grouped[item.area][item.column] = grouped[item.area][item.column] || [];
    grouped[item.area][item.column].push(item);
  }
  return grouped;
}

export async function saveNavItem(data) {
  if (data.id) {
    const row = await prisma.navItem.update({
      where: { id: String(data.id) },
      data: {
        label: String(data.label),
        href: String(data.href),
        position: Number.isFinite(data.position) ? data.position : 0,
        column: data.column ? String(data.column) : undefined
      }
    });
    return row.id;
  }
  const row = await prisma.navItem.create({
    data: {
      area: String(data.area || 'header'),
      column: String(data.column || 'main'),
      label: String(data.label),
      href: String(data.href),
      position: Number.isFinite(data.position) ? data.position : 0
    }
  });
  return row.id;
}

export async function deleteNavItem(id) {
  await prisma.navItem.delete({ where: { id: String(id) } });
  return true;
}

/* -------------------------------- faq --------------------------------- */

export async function listFaq() {
  const rows = await prisma.faqItem.findMany({ orderBy: { position: 'asc' } });
  return rows.map((row) => ({ id: row.id, question: row.question, answer: row.answer, position: row.position }));
}

export async function saveFaqItem(data) {
  if (data.id) {
    const row = await prisma.faqItem.update({
      where: { id: String(data.id) },
      data: { question: String(data.question), answer: String(data.answer), position: Number(data.position) || 0 }
    });
    return row.id;
  }
  const row = await prisma.faqItem.create({
    data: { question: String(data.question), answer: String(data.answer), position: Number(data.position) || 0 }
  });
  return row.id;
}

export async function deleteFaqItem(id) {
  await prisma.faqItem.delete({ where: { id: String(id) } });
  return true;
}

/* -------------------------------- seo --------------------------------- */

export async function getSeo(pageKey) {
  const row = await prisma.pageSeo.findUnique({ where: { pageKey: String(pageKey) } });
  if (!row) return null;
  return { pageKey: row.pageKey, title: row.title, description: row.description, ogImagePath: row.ogImagePath || '' };
}

export async function listSeo() {
  const rows = await prisma.pageSeo.findMany({ orderBy: { pageKey: 'asc' } });
  return rows.map((row) => ({ pageKey: row.pageKey, title: row.title, description: row.description, ogImagePath: row.ogImagePath || '' }));
}

export async function saveSeo(data) {
  const row = await prisma.pageSeo.upsert({
    where: { pageKey: String(data.pageKey) },
    update: { title: String(data.title), description: String(data.description), ogImagePath: data.ogImagePath ? String(data.ogImagePath) : null },
    create: {
      pageKey: String(data.pageKey), title: String(data.title), description: String(data.description),
      ogImagePath: data.ogImagePath ? String(data.ogImagePath) : null
    }
  });
  return row.pageKey;
}

/* ----------------------------- settings ------------------------------- */

export async function listSettings() {
  const rows = await prisma.siteSetting.findMany({ orderBy: { key: 'asc' } });
  const out = {};
  for (const row of rows) out[row.key] = row.value;
  return out;
}

export async function saveSettings(patch) {
  for (const key of Object.keys(patch || {})) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: String(patch[key]) },
      create: { key, value: String(patch[key]) }
    });
  }
  bustCatalogueCache();
  return listSettings();
}

export async function getSiteConfig() {
  const settings = await listSettings();
  return {
    deliveryThreshold: Number(settings['site.deliveryThreshold'] || 799),
    deliveryFee: Number(settings['site.deliveryFee'] || 60),
    currencySymbol: settings['site.currencySymbol'] || '\u20b9',
    contactEmail: settings['site.contactEmail'] || 'hello@soulfit.in',
    contactPhone: settings['site.contactPhone'] || '',
    address: settings['site.address'] || '',
    socialInstagram: settings['site.socialInstagram'] || '',
    socialFacebook: settings['site.socialFacebook'] || '',
    socialTwitter: settings['site.socialTwitter'] || '',
    raw: settings
  };
}
