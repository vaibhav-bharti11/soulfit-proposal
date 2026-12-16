// Seeds the database from the content the site already had.
// Idempotent: re-running updates rows instead of duplicating them.
import { config } from 'dotenv';
config({ path: '.env.local' });
config();
import { randomBytes } from 'node:crypto';
import { writeFileSync, mkdirSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { SEED_PRODUCTS } from '../lib/seed-products.mjs';
import { journal as SEED_JOURNAL } from '../lib/seed-journal.mjs';
import { hashPassword } from '../lib/password.mjs';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const adapter = url.startsWith('file:')
  ? new PrismaBetterSqlite3({ url })
  : new PrismaPg({ connectionString: url });
const prisma = new PrismaClient({ adapter });

const CONTENT = {
  home: {
    label: 'Home',
    blocks: [
      ['hero.line1', 'Goodness,'],
      ['hero.line2', 'in every grain.'],
      ['hero.lead', 'Soulfit brings the goodness of millets into everyday cooking, plainly described.'],
      ['range.line1', 'Millets for the'],
      ['range.line2', 'everyday kitchen.'],
      ['range.body', 'A considered range of millets, with clear product details and a simple path from curiosity to checkout.'],
      ['forum.line1', 'The goodness of millets.'],
      ['forum.line2', 'A home for the people'],
      ['forum.line3', 'who cook them.']
    ]
  },
  shop: {
    label: 'The range',
    blocks: [
      ['shop.title', 'Five grains, plainly described.'],
      ['shop.note', 'Each lot is cleaned, unpolished and packed close to harvest. One weight, one price, no sizes to compare.'],
      ['shop.foot.title', 'Not sure where to start?'],
      ['shop.foot.body', 'Little millet cooks closest to rice and is the easiest swap for a household that has not cooked a millet before. Foxtail is the one we cook most often. Ragi is the only flour on the shelf, stone-ground and packed within three days of grinding.']
    ]
  },
  story: {
    label: 'What Soulfit is',
    blocks: [
      ['story.title', 'Millets, and the people who cook them.'],
      ['story.note', 'Two halves: a range of millets, and a forum for the people cooking them.']
    ]
  },
  journal: {
    label: 'The journal',
    blocks: [
      ['journal.title', 'Notes from the kitchen.'],
      ['journal.note', 'What we cook, what we get wrong, and what the shelf costs. Written as we go, not as a content plan.']
    ]
  },
  contact: {
    label: 'Contact',
    blocks: [
      ['contact.title', 'Write to us.'],
      ['contact.note', 'Order questions, cooking questions, or something wrong with a pouch. It all reaches the same desk.']
    ]
  }
};

async function seedProducts() {
  for (const [index, item] of SEED_PRODUCTS.entries()) {
    const data = {
      name: item.name,
      localName: item.local,
      latin: item.latin,
      kind: item.kind,
      weightLabel: item.weight,
      price: item.price,
      stock: item.stock,
      imagePath: item.image,
      imageAlt: item.imageAlt,
      tagline: item.tagline,
      summary: item.summary,
      position: index
    };
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: data,
      create: { slug: item.slug, ...data }
    });

    for (const [key, paragraphs] of Object.entries(item.tabs)) {
      await prisma.productSection.deleteMany({ where: { productId: product.id, key } });
      await prisma.productSection.createMany({
        data: paragraphs.map((body, position) => ({ productId: product.id, key, position, body }))
      });
    }

    await prisma.nutritionFact.deleteMany({ where: { productId: product.id } });
    await prisma.nutritionFact.createMany({
      data: item.nutrition.map(([label, value], position) => ({ productId: product.id, label, value, position }))
    });
  }
  console.log('products: ' + SEED_PRODUCTS.length);
}

async function seedJournal() {
  for (const [index, article] of SEED_JOURNAL.entries()) {
    const data = {
      title: article.title,
      dek: article.dek,
      readingTime: article.reading,
      imagePath: article.image,
      imageAlt: article.imageAlt,
      publishedAt: new Date(article.date + 'T09:00:00Z'),
      position: index
    };
    const row = await prisma.journalArticle.upsert({
      where: { slug: article.slug },
      update: data,
      create: { slug: article.slug, ...data }
    });
    await prisma.journalBlock.deleteMany({ where: { articleId: row.id } });
    await prisma.journalBlock.createMany({
      data: article.body.map((block, position) => ({
        articleId: row.id,
        type: block.type,
        text: block.text,
        position
      }))
    });
  }
  console.log('journal: ' + SEED_JOURNAL.length);
}

async function seedContent() {
  for (const [pageKey, page] of Object.entries(CONTENT)) {
    const row = await prisma.pageContent.upsert({
      where: { pageKey },
      update: { label: page.label },
      create: { pageKey, label: page.label }
    });
    for (const [position, [key, value]] of page.blocks.entries()) {
      await prisma.contentBlock.upsert({
        where: { pageContentId_key: { pageContentId: row.id, key } },
        update: {},
        create: { pageContentId: row.id, key, value, position }
      });
    }
  }
  console.log('content pages: ' + Object.keys(CONTENT).length);
}

async function seedSettings() {
  const settings = {
    'site.supportEmail': 'hello@soulfit.in',
    'site.deliveryThreshold': '799',
    'site.deliveryFee': '60'
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log('settings: ' + Object.keys(settings).length);
}

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || 'desk@soulfit.in').toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    console.log('admin: ' + email + ' already exists');
    return;
  }
  const password = randomBytes(18).toString('base64url');
  await prisma.adminUser.create({
    data: { email, name: 'Soulfit desk', passwordHash: hashPassword(password), role: 'admin' }
  });
  const outDir = process.env.SEED_PASSWORD_DIR || '/tmp';
  mkdirSync(outDir, { recursive: true });
  const path = outDir + '/soulfit-admin-password.txt';
  writeFileSync(path, password, { mode: 0o600 });
  console.log('admin: created ' + email + '; password written to ' + path);
}

async function main() {
  await seedProducts();
  await seedJournal();
  await seedContent();
  await seedSettings();
  await seedAdmin();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
