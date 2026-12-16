import puppeteer from '/downloads/work/shots/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';
import { Client } from 'pg';

const env = Object.fromEntries(
  fs.readFileSync('.env.local', 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => {
    const i = l.indexOf('=');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  })
);
const c = new Client({ connectionString: env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await c.connect();

// a live automatic offer so the cart screenshot shows the saving line too
await c.query('delete from "Offer"');
const now = Date.now();
await c.query(
  `insert into "Offer"(id,name,code,scope,"discountType",value,"startsAt","endsAt","minSubtotal","usageCap","perPhoneOnce",disabled,"createdAt","updatedAt")
   values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now(),now())`,
  ['offer-harvest', 'Harvest week', null, 'all', 'percent', 10, new Date(now - 86400000).toISOString(), new Date(now + 6 * 86400000).toISOString(), 0, 200, false, false]
);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb']
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await page.goto('http://localhost:4180/shop/foxtail-millet', { waitUntil: 'load', timeout: 60000 });
await wait(900);
await page.evaluate(() => {
  [...document.querySelectorAll('button')].find((b) => /add to cart/i.test(b.textContent)).click();
});
await wait(500);
await page.goto('http://localhost:4180/shop/kodo-millet', { waitUntil: 'load', timeout: 60000 });
await wait(800);
await page.evaluate(() => {
  const button = [...document.querySelectorAll('button')].find((b) => /add to cart/i.test(b.textContent));
  if (button) button.click();
});
await wait(400);
await page.goto('http://localhost:4180/cart', { waitUntil: 'load', timeout: 60000 });
await page.waitForSelector('.cart-line', { timeout: 20000 });
await wait(1800);

const images = await page.evaluate(() =>
  [...document.querySelectorAll('.cart-line img')].map((img) => ({
    src: img.currentSrc || img.src,
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    shown: Math.round(img.getBoundingClientRect().width)
  }))
);
console.log('cart line images:', JSON.stringify(images));
const rows = await page.evaluate(() => [...document.querySelectorAll('.sum-row')].map((r) => r.innerText.replace(/\n/g, ' | ')));
console.log('summary rows:', JSON.stringify(rows));

await page.screenshot({ path: '/downloads/work/shots/offers/06-cart-fixed.png' });
await browser.close();
await c.end();
console.log('done');
