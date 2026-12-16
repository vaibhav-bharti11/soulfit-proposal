/**
 * Media helpers. The database stores object paths; the public URL is built from
 * the Supabase project URL, so nothing in the code hardcodes a host.
 */
export function mediaUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path) || path.startsWith('/')) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/media/${path}`;
}

/** The crop each slot actually shows, so the admin preview matches the page. */
export const CROPS = {
  'product.card': { ratio: 4 / 5, label: 'Product card, 4:5' },
  'product.hero': { ratio: 4 / 5, label: 'Product page, 4:5' },
  'journal.cover': { ratio: 16 / 10, label: 'Journal card, 16:10' },
  'journal.figure': { ratio: 16 / 7, label: 'Article figure, 16:7' },
  'page.head': { ratio: 2.1, label: 'Page head, wide' },
  'home.hero': { ratio: 1.5, label: 'Hero background, full bleed' },
  'home.photo': { ratio: 1.5, label: 'Photo, 3:2' },
  'home.wide': { ratio: 1.6, label: 'Wide panel' },
  'site.logo': { ratio: 1, label: 'Logo, square' },
  'site.footer': { ratio: 1.55, label: 'Footer image' }
};
