// Pushes the site's images into Supabase Storage, records them as media, and
// seeds navigation, FAQ, SEO, settings and the image slots the pages read.
import { config } from 'dotenv';
config({ path: '.env.local' });
config();
import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const url = process.env.DATABASE_URL;
const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !BASE || !KEY) {
  console.error('DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
  process.exit(1);
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const BUCKET = 'media';

const ALT = {
  'hero.webp': 'Golden and red millets in glass jars on a sunlit kitchen counter',
  'lifestyle.webp': 'Millet being poured into a stoneware bowl in natural light',
  'gen-range.webp': 'Five small bowls of different millets on raw linen in warm side light',
  'gen-card-1.webp': 'Glass jars of millet on a wooden shelf in morning light',
  'gen-card-2.webp': 'Cooked millet in a stoneware bowl with a wooden spoon',
  'gen-card-3.webp': 'Millet flour in a shallow bowl beside millet stems on dark wood',
  'gen-card-4.webp': 'Millet grains scattered on a dark stone surface',
  'gen-vision.webp': 'A warm kitchen counter with millet jars and a cooked bowl in window light',
  'gen-closing.webp': 'A warm kitchen counter with a bowl of cooked millet at dusk',
  'gen-footer.webp': 'Millet grain heads in golden evening light',
  'shop-hero.jpg': 'Small bowls of different millets arranged on raw linen',
  'story-hero.jpg': 'A warm kitchen counter with a bowl of cooked millet at dusk',
  'contact-hero.jpg': 'Millet being poured into a stoneware bowl in natural light',
  'soulfit-logo.png': 'Soulfit wordmark',
  'pack-foxtail.jpg': 'Soulfit Foxtail Millet pouch on a stone counter with a bowl of golden millet',
  'pack-kodo.jpg': 'Soulfit Kodo Millet pouch beside a stone bowl of kodo grains on a linen cloth',
  'pack-barnyard.jpg': 'Soulfit Barnyard Millet pouch on a stone slab with a bowl of pale grains',
  'pack-little.jpg': 'Soulfit Little Millet pouch beside a stone bowl of small pale grains',
  'pack-ragi.jpg': 'Soulfit Ragi Flour pouch on a stone counter with a bowl of dark ragi grains',
  'journal-1.jpg': 'A stone bowl of foxtail millet beside a grain head on a stone counter',
  'journal-2.jpg': 'A stone bowl filled with dark ragi grains on a stone counter',
  'journal-3.jpg': 'A cooked millet bowl on a linen cloth in window light',
  'journal-4.jpg': 'Millet grain heads drying in the sun'
};

const SLOTS = [
  ['home', 'logo', 'soulfit-logo.png', 'site.logo'],
  ['home', 'hero.background', 'hero.webp', 'home.hero'],
  ['home', 'hero.storyCard', 'lifestyle.webp', 'home.photo'],
  ['home', 'statement.background', 'lifestyle.webp', 'home.hero'],
  ['home', 'range.background', 'gen-range.webp', 'home.hero'],
  ['home', 'benefit.1', 'gen-card-1.webp', 'home.photo'],
  ['home', 'benefit.2', 'gen-card-2.webp', 'home.photo'],
  ['home', 'benefit.3', 'gen-card-3.webp', 'home.photo'],
  ['home', 'benefit.4', 'gen-card-4.webp', 'home.photo'],
  ['home', 'forum.background', 'gen-vision.webp', 'home.wide'],
  ['home', 'closing.background', 'gen-closing.webp', 'home.wide'],
  ['shop', 'head.image', 'shop-hero.jpg', 'page.head'],
  ['story', 'head.image', 'story-hero.jpg', 'page.head'],
  ['journal', 'head.image', 'story-hero.jpg', 'page.head'],
  ['contact', 'head.image', 'contact-hero.jpg', 'page.head'],
  ['site', 'footer.image', 'gen-footer.webp', 'site.footer'],
  ['site', 'header.logo', 'soulfit-logo.png', 'site.logo']
];

const NAV = {
  header: {
    main: [
      ['Shop the range', '/shop'],
      ['What Soulfit is', '/story'],
      ['The journal', '/journal'],
      ['Contact', '/contact']
    ]
  },
  footer: {
    explore: [
      ['The range', '/shop'],
      ['What Soulfit is', '/story'],
      ['The journal', '/journal'],
      ['Contact', '/contact']
    ],
    soulfit: [
      ['Shipping and returns', '/shipping'],
      ['Questions', '/faq'],
      ['Privacy', '/privacy'],
      ['Terms', '/terms']
    ]
  }
};

const FAQ = [
  ["How much water does a millet need?", "Foxtail and little take two cups of water to one cup of grain. Barnyard takes one and three-quarters. Kodo takes two and a half. Ragi is a flour, so it is measured by feel.\n\nSoak for ten to twenty minutes before cooking, except barnyard, which does not need it."],
  ["Do I have to soak millets overnight?", "No. Ten to twenty minutes is enough, and it is for even cooking rather than softening. Overnight soaking makes the grain cook unevenly and lose its shape."],
  ["Which one should I buy first?", "Little millet. It cooks closest to rice and is the least unfamiliar. Foxtail is the one we cook most often, and barnyard is the quickest."],
  ["Why is the ragi flour more expensive per kilo than the grains?", "Milling costs money and loses weight, and stone grinding is slower than a roller mill. Priced per kilo, the flour is the most expensive thing on the shelf, which is the honest order.\n\nWe keep every pouch at 500 g so the shelf is easy to compare without arithmetic in the aisle."],
  ["How long does delivery take?", "Three to five working days depending on the PIN code. We pack on the day you order and dispatch within two working days."],
  ["How do I pay?", "On delivery, in cash or by UPI. Nothing is charged before the parcel reaches you, and there is no card step on this site."],
  ["Is delivery free?", "Free over Rs 799. Below that it is Rs 60, which is roughly what a parcel costs to send."],
  ["What if a pouch arrives damaged?", "Write to us within seven days with the order number and a photograph, and we replace the pouch or refund it. Nothing needs to be sent back."],
  ["How should I store the grain?", "Sealed in a cool, dry cupboard away from the stove. Decant into a glass jar once opened.\n\nRagi flour is the exception: keep it in the fridge once opened and use it within six weeks, because the oils in the bran turn."],
  ["Is any of this organic?", "We do not claim organic certification on any pouch, because we do not hold it. The grain is rain-fed, cleaned and unpolished, and that is what we can stand behind."],
  ["Do you ship outside India?", "Not yet. Every order on this site is within India."]
];

const SEO = [
  ['home', 'Soulfit — Millets for the everyday kitchen', 'Soulfit brings the goodness of millets into everyday cooking: five grains, plainly described, and a forum for the people who cook them.'],
  ['shop', 'The range — Soulfit', 'Five millets, plainly described: foxtail, kodo, barnyard, little and stone-ground ragi flour.'],
  ['story', 'What Soulfit is — Soulfit', 'Soulfit is a health and wellness forum with a millet shop attached: five grains, plainly described.'],
  ['journal', 'The journal — Soulfit', 'Notes on cooking millets: where to start, how much water, and what the shelf costs.'],
  ['contact', 'Contact — Soulfit', 'Write to Soulfit about an order, a grain or a question about cooking millets.'],
  ['faq', 'Questions — Soulfit', 'How much is in a pouch, how long it keeps, how delivery is charged, and the rest.']
];

const SETTINGS = {
  'site.deliveryThreshold': '799',
  'site.deliveryFee': '60',
  'site.currencySymbol': '\u20b9',
  'site.contactEmail': 'hello@soulfit.in',
  'site.contactPhone': '+91 135 271 4400',
  'site.address': 'Rajpur Road, Dehradun, Uttarakhand 248001',
  'site.socialInstagram': 'https://instagram.com/soulfit',
  'site.facebook': '',
  'site.socialTwitter': ''
};

async function ensureBucket() {
  const response = await fetch(`${BASE}/storage/v1/bucket`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, file_size_limit: 10485760 })
  });
  return response.ok ? 'created' : 'exists';
}

async function upload(file) {
  const bytes = readFileSync(`public/assets/${file}`);
  const type = file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const path = `site/${file}`;
  const response = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      apikey: KEY,
      'Content-Type': type,
      'x-upsert': 'true',
      'cache-control': '31536000'
    },
    body: bytes
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error('upload ' + file + ': ' + response.status + ' ' + text.slice(0, 160));
  }
  await prisma.mediaAsset.upsert({
    where: { path },
    update: { mimeType: type, bytes: bytes.byteLength, alt: ALT[file] || null },
    create: { path, bucket: BUCKET, mimeType: type, bytes: bytes.byteLength, alt: ALT[file] || null }
  });
  return path;
}

async function main() {
  console.log('bucket: ' + (await ensureBucket()));

  const paths = {};
  for (const file of Object.keys(ALT)) {
    paths[file] = await upload(file);
  }
  console.log('uploaded ' + Object.keys(paths).length + ' images to storage');

  for (const [pageKey, key, file, crop] of SLOTS) {
    const page = await prisma.pageContent.upsert({
      where: { pageKey },
      update: {},
      create: { pageKey, label: pageKey }
    });
    const existing = await prisma.contentBlock.findUnique({
      where: { pageContentId_key: { pageContentId: page.id, key } }
    });
    if (existing) continue;
    await prisma.contentBlock.create({
      data: { pageContentId: page.id, key, kind: 'image', value: paths[file], position: 90 }
    });
    void crop;
  }
  console.log('image slots: ' + SLOTS.length);

  await prisma.navItem.deleteMany({});
  let navCount = 0;
  for (const [area, columns] of Object.entries(NAV)) {
    for (const [column, items] of Object.entries(columns)) {
      for (const [position, [label, href]] of items.entries()) {
        await prisma.navItem.create({ data: { area, column, label, href, position } });
        navCount += 1;
      }
    }
  }
  console.log('nav items: ' + navCount);

  const faqCount = await prisma.faqItem.count();
  if (faqCount === 0) {
    for (const [position, [question, answer]] of FAQ.entries()) {
      await prisma.faqItem.create({ data: { question, answer, position } });
    }
  }
  console.log('faq items: ' + (await prisma.faqItem.count()));

  for (const [pageKey, title, description] of SEO) {
    await prisma.pageSeo.upsert({
      where: { pageKey },
      update: { title, description },
      create: { pageKey, title, description, ogImagePath: paths['hero.webp'] }
    });
  }
  console.log('seo rows: ' + (await prisma.pageSeo.count()));

  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log('settings: ' + (await prisma.siteSetting.count()));

  const packs = {
    'foxtail-millet': 'pack-foxtail.jpg',
    'kodo-millet': 'pack-kodo.jpg',
    'barnyard-millet': 'pack-barnyard.jpg',
    'little-millet': 'pack-little.jpg',
    'ragi-flour': 'pack-ragi.jpg'
  };
  for (const [slug, file] of Object.entries(packs)) {
    await prisma.product.update({ where: { slug }, data: { imagePath: paths[file], imageAlt: ALT[file] } });
  }
  const articles = await prisma.journalArticle.findMany({ select: { slug: true } });
  const journalFiles = ['journal-1.jpg', 'journal-2.jpg', 'journal-3.jpg', 'journal-4.jpg'];
  for (const [index, article] of articles.entries()) {
    const file = journalFiles[index % journalFiles.length];
    await prisma.journalArticle.update({ where: { slug: article.slug }, data: { imagePath: paths[file] } });
  }
  console.log('products and articles now point at storage');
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
