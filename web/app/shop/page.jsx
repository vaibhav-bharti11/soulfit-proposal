import Link from 'next/link';
import { getSeo } from '../../lib/repo';
import { mediaUrl } from '../../lib/media';
import ShopGrid from '../../components/ShopGrid';
import { listPricedProducts, getPageBlocks } from '../../lib/repo';
import Editable from '../../components/Editable';
import Img from '../../components/Img';

export async function generateMetadata() {
  const seo = await getSeo('shop');
  return seo
    ? { title: seo.title, description: seo.description, openGraph: { images: seo.ogImagePath ? [mediaUrl(seo.ogImagePath)] : [] } }
    : { title: 'The range — Soulfit', description: '' };
}

export default async function ShopPage() {
  const [products, content] = await Promise.all([listPricedProducts(), getPageBlocks('shop')]);
  const b = content.blocks;
  return (
    <main id="main" className="page">
      <section className="page-head" aria-labelledby="shop-title">
        <div className="page-head-media">
          <Img page="shop" blockKey="head.image" crop="page.head" src={mediaUrl(b['head.image'] || 'site/shop-hero.jpg')} alt="Small bowls of different millets arranged on raw linen" />
          <div className="shade" />
        </div>
        <div className="page-head-inner">
          <div>
            <p className="crumb micro"><Link href="/">Soulfit</Link><span>—</span><span>The range</span></p>
            <p className="eyebrow">THE RANGE</p>
            <h1 id="shop-title"><Editable page="shop" blockKey="shop.title" value={b['shop.title'] || 'Five grains, plainly described.'} /></h1>
          </div>
          <p className="page-head-note">
            <Editable
              page="shop"
              blockKey="shop.note"
              multiline
              value={b['shop.note'] || 'Each lot is cleaned, unpolished and packed close to harvest. One weight, one price, no sizes to compare.'}
            />
          </p>
        </div>
      </section>

      <ShopGrid products={products} />

      <section className="shop-foot">
        <h3><Editable page="shop" blockKey="shop.foot.title" value={b['shop.foot.title'] || 'Not sure where to start?'} /></h3>
        <div>
          <p>
            Little millet cooks closest to rice and is the easiest swap for a household that has not
            cooked a millet before. Foxtail is the one we cook most often. Ragi is the only flour on
            the shelf, stone-ground and packed within three days of grinding.
          </p>
          <Link className="link-underline" href="/journal/starting-with-millets" style={{ marginTop: 22, display: 'inline-block' }}>
            Read: starting with millets
          </Link>
        </div>
      </section>
    </main>
  );
}
