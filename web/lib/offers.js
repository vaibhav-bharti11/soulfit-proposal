import prisma from './db';

/**
 * Offers. Every number here is recomputed on the server from the stored offer,
 * never from what the browser sent.
 *
 * Free delivery reads the goods subtotal before any discount: a customer who
 * spends past the threshold keeps free delivery even when an offer then brings
 * the amount they pay below it.
 */

export class OfferError extends Error {}

export const SCOPES = ['all', 'products', 'product'];
export const DISCOUNT_TYPES = ['percent', 'flat', 'price'];

const withProducts = {
  products: { include: { product: { select: { name: true } } } }
};

export function stateOf(offer, used = 0, now = new Date()) {
  if (offer.disabled) return 'disabled';
  if (offer.startsAt && new Date(offer.startsAt).getTime() > now.getTime()) return 'scheduled';
  if (offer.endsAt && new Date(offer.endsAt).getTime() < now.getTime()) return 'expired';
  if (offer.usageCap != null && used >= offer.usageCap) return 'used-up';
  return 'active';
}

export function stateMessage(state) {
  if (state === 'scheduled') return 'That code is not live yet.';
  if (state === 'expired') return 'That code has ended.';
  if (state === 'used-up') return 'That code has been fully used.';
  if (state === 'disabled') return 'That code is not available.';
  return '';
}

export function shapeOffer(row, used = 0, now = new Date()) {
  return {
    id: row.id,
    name: row.name,
    code: row.code || '',
    scope: row.scope,
    discountType: row.discountType,
    value: row.value,
    startsAt: row.startsAt ? new Date(row.startsAt).toISOString() : '',
    endsAt: row.endsAt ? new Date(row.endsAt).toISOString() : '',
    minSubtotal: row.minSubtotal,
    usageCap: row.usageCap,
    perPhoneOnce: row.perPhoneOnce,
    disabled: row.disabled,
    used,
    state: stateOf(row, used, now),
    productIds: (row.products || []).map((item) => item.productId),
    productNames: (row.products || []).map((item) => (item.product ? item.product.name : '')).filter(Boolean)
  };
}

function applies(offer, line) {
  if (offer.scope === 'all') return true;
  return (offer.products || []).some((item) => item.productId === line.productId);
}

export function discountFor(offer, lines) {
  const qualifying = (lines || []).filter((line) => applies(offer, line));
  const goods = qualifying.reduce((sum, line) => sum + line.price * line.qty, 0);
  if (goods <= 0) return 0;
  if (offer.discountType === 'percent') return Math.min(goods, Math.round((goods * offer.value) / 100));
  if (offer.discountType === 'flat') return Math.min(goods, Math.max(0, offer.value));
  const units = qualifying.reduce((sum, line) => sum + line.qty, 0);
  return Math.max(0, Math.min(goods, goods - Math.max(0, offer.value) * units));
}

export function describe(offer) {
  if (offer.discountType === 'percent') return `${offer.value}% off`;
  if (offer.discountType === 'flat') return `₹${offer.value} off`;
  return `at ₹${offer.value}`;
}

async function usedCount(db, offerId) {
  return db.order.count({ where: { offerId } });
}

export async function listOffers(db = prisma) {
  const rows = await db.offer.findMany({ orderBy: [{ createdAt: 'desc' }], include: withProducts });
  const now = new Date();
  const out = [];
  for (const row of rows) out.push(shapeOffer(row, await usedCount(db, row.id), now));
  return out;
}

async function activeAutomatic(db, now = new Date()) {
  const rows = await db.offer.findMany({ where: { disabled: false, code: null }, include: withProducts });
  const live = [];
  for (const row of rows) {
    if (stateOf(row, await usedCount(db, row.id), now) === 'active') live.push(row);
  }
  return live;
}

/** The best automatic price per product, for cards and product pages. */
export async function publicPrices(products, db = prisma) {
  const offers = await activeAutomatic(db);
  const map = {};
  for (const product of products) {
    let best = null;
    for (const offer of offers) {
      const line = [{ productId: product.id, price: product.price, qty: 1 }];
      const discount = discountFor(offer, line);
      if (discount <= 0) continue;
      if (!best || discount > best.discount) {
        best = { name: offer.name, label: describe(offer), discount, price: Math.max(0, product.price - discount) };
      }
    }
    if (best) map[product.slug] = best;
  }
  return map;
}

/**
 * What the cart and checkout should show. Same rules the order uses, so the
 * price on screen and the price charged cannot drift apart.
 */
export async function quoteOffer({ lines, code, phone, db = prisma }) {
  const subtotal = (lines || []).reduce((sum, line) => sum + line.price * line.qty, 0);
  const empty = { applied: null, discount: 0, message: '', rejected: false, subtotal };
  if (!lines || !lines.length) return empty;

  const wanted = String(code || '').trim();
  if (wanted) {
    const row = await db.offer.findFirst({
      where: { code: { equals: wanted, mode: 'insensitive' } },
      include: withProducts
    });
    if (!row) return { ...empty, message: 'We do not recognise that code.', rejected: true };
    const used = await usedCount(db, row.id);
    const state = stateOf(row, used);
    if (state !== 'active') return { ...empty, message: stateMessage(state), rejected: true };
    if (subtotal < row.minSubtotal) {
      return { ...empty, message: `Spend ₹${row.minSubtotal} to use ${row.code}.`, rejected: true };
    }
    const discount = discountFor(row, lines);
    if (discount <= 0) {
      return { ...empty, message: 'That code does not apply to anything in your cart.', rejected: true };
    }
    if (phone && row.perPhoneOnce) {
      const mine = await db.order.count({ where: { offerId: row.id, customerPhone: String(phone) } });
      if (mine > 0) {
        return { ...empty, message: 'That code has already been used with this phone number.', rejected: true };
      }
    }
    return {
      applied: { id: row.id, name: row.name, code: row.code, discount },
      discount,
      message: `${row.name} applied.`,
      rejected: false,
      subtotal
    };
  }

  const offers = await activeAutomatic(db);
  let best = null;
  for (const offer of offers) {
    if (subtotal < offer.minSubtotal) continue;
    const discount = discountFor(offer, lines);
    if (discount > 0 && (!best || discount > best.discount)) {
      best = { id: offer.id, name: offer.name, code: '', discount };
    }
  }
  return best
    ? { applied: best, discount: best.discount, message: '', rejected: false, subtotal }
    : { ...empty };
}

export function normaliseOfferInput(body) {
  const name = String((body && body.name) || '').trim();
  if (!name) throw new OfferError('Give the offer a name.');
  const scope = SCOPES.includes(body.scope) ? body.scope : 'all';
  const discountType = DISCOUNT_TYPES.includes(body.discountType) ? body.discountType : null;
  if (!discountType) throw new OfferError('Choose a discount type.');
  const value = parseInt(body.value, 10);
  if (!Number.isFinite(value) || value < 0) throw new OfferError('Enter a discount amount.');
  if (discountType === 'percent' && (value < 1 || value > 100)) throw new OfferError('A percentage has to be between 1 and 100.');
  if (discountType === 'flat' && value < 1) throw new OfferError('A flat discount has to be at least ₹1.');
  if (discountType === 'price' && value < 1) throw new OfferError('A fixed price has to be at least ₹1.');
  if (discountType === 'price' && scope === 'all') {
    throw new OfferError('A fixed price needs the offer limited to chosen products.');
  }
  const code = String(body.code || '').trim().toUpperCase() || null;
  if (code && !/^[A-Z0-9-]{3,24}$/.test(code)) {
    throw new OfferError('A code is 3 to 24 letters, numbers or dashes.');
  }
  const productIds = scope === 'all' ? [] : [...new Set((body.productIds || []).map(String).filter(Boolean))];
  if (scope !== 'all' && !productIds.length) throw new OfferError('Choose at least one product for this offer.');
  const minSubtotal = Math.max(0, parseInt(body.minSubtotal, 10) || 0);
  const usageCap = body.usageCap === '' || body.usageCap == null ? null : Math.max(1, parseInt(body.usageCap, 10) || 0) || null;
  const date = (raw) => {
    if (!raw) return null;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) throw new OfferError('That date could not be read.');
    return parsed;
  };
  const startsAt = date(body.startsAt);
  const endsAt = date(body.endsAt);
  if (startsAt && endsAt && endsAt.getTime() <= startsAt.getTime()) {
    throw new OfferError('The end has to come after the start.');
  }
  return {
    name,
    code,
    scope,
    discountType,
    value,
    startsAt,
    endsAt,
    minSubtotal,
    usageCap,
    perPhoneOnce: Boolean(body.perPhoneOnce),
    disabled: Boolean(body.disabled),
    productIds
  };
}

export async function saveOffer(body, id) {
  const data = normaliseOfferInput(body);
  const clash = data.code
    ? await prisma.offer.findFirst({ where: { code: data.code, NOT: id ? { id } : undefined } })
    : null;
  if (clash) throw new OfferError('That code is already on another offer.');

  const { productIds, ...fields } = data;
  const links = productIds.map((productId) => ({ productId }));
  const row = id
    ? await prisma.offer.update({
        where: { id },
        data: { ...fields, products: { deleteMany: {}, create: links } },
        include: withProducts
      })
    : await prisma.offer.create({
        data: { ...fields, products: { create: links } },
        include: withProducts
      });
  return shapeOffer(row, await usedCount(prisma, row.id));
}

export async function deleteOffer(id) {
  const used = await prisma.order.count({ where: { offerId: id } });
  // Orders keep the name, code and discount they were charged, so deleting the
  // offer cannot change history; the link is set to null by the schema.
  await prisma.offer.delete({ where: { id } });
  return { deleted: true, ordersKept: used };
}
