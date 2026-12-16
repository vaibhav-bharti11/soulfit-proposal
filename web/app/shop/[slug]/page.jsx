import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToCart from '../../../components/AddToCart';
import ProductCard from '../../../components/ProductCard';
import Tabs from '../../../components/Tabs';
import { inr, DELIVERY_THRESHOLD } from '../../../lib/products';
import { getPricedProduct as getProduct, relatedTo } from '../../../lib/repo';
import { mediaUrl } from '../../../lib/media';
import Img from '../../../components/Img';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Not found - Soulfit' };
  return { title: product.name + ' - Soulfit', description: product.summary };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const soldOut = product.stock < 1;
  const related = await relatedTo(product.slug);
  const tabs = [
    {
      id: 'origin',
      label: 'Origin',
      node: <div>{product.tabs.origin.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}</div>
    },
    {
      id: 'kitchen',
      label: 'In the kitchen',
      node: <div>{product.tabs.kitchen.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}</div>
    },
    {
      id: 'nutrition',
      label: 'Nutrition',
      node: (
        <div>
          <table className="nutrition">
            <caption>Per 100 g, raw</caption>
            <tbody>
              {product.nutrition.map(([label, value]) => (
                <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    },
    {
      id: 'storage',
      label: 'Storage',
      node: <div>{product.tabs.storage.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}</div>
    },
    {
      id: 'delivery',
      label: 'Delivery',
      node: (
        <div>
          <p>We pack on the day you order and dispatch within two working days. Delivery is free on orders over {inr(DELIVERY_THRESHOLD)} and {inr(60)} below that.</p>
          <p>You pay on delivery. We call the number you give us before the parcel leaves, and again if the address needs a second look.</p>
          <p><Link href="/shipping">Shipping and returns</Link> has the full detail, including what we do if a pouch arrives damaged.</p>
        </div>
      )
    }
  ];

  return (
    <main id="main" className="page">
      <section className="product">
        <div className="product-media">
          <Img src={mediaUrl(product.image)} alt={product.imageAlt} productSlug={product.slug} crop="product.hero" />
        </div>
        <div className="product-info">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}>
            <Link href="/">Soulfit</Link><span>-</span><Link href="/shop">The range</Link><span>-</span><span>{product.name}</span>
          </p>
          <p className="eyebrow" style={{ borderColor: 'var(--ink)', color: 'var(--ink)' }}>
            {product.kind.toUpperCase()} · {product.weight}
          </p>
          <h1>{product.name}</h1>
          <p className="product-local">{product.local} · {product.latin}</p>
          <div className="product-price">
            {product.offer ? (
              <>
                <b>{inr(product.offer.price)}</b>
                <s className="price-was">{inr(product.price)}</s>
                <span>{product.weight} pouch</span>
                <em className="offer-name">{product.offer.name}</em>
              </>
            ) : (
              <>
                <b>{inr(product.price)}</b>
                <span>{product.weight} pouch</span>
              </>
            )}
          </div>
          <p className="product-summary">{product.summary}</p>
          <AddToCart product={product} />
          <dl className="product-facts">
            <div><dt>Weight</dt><dd>{product.weight}</dd></div>
            <div><dt>Grain</dt><dd>{product.kind}</dd></div>
            <div><dt>Availability</dt><dd>{soldOut ? 'Sold out this season' : product.stock + ' pouches in this lot'}</dd></div>
            <div><dt>Delivery</dt><dd>Free over {inr(DELIVERY_THRESHOLD)}</dd></div>
          </dl>
        </div>
      </section>

      <section className="tabs">
        <Tabs items={tabs} label={product.name + ' details'} />
      </section>

      <section className="related">
        <div className="related-head">
          <h2>Also on the shelf</h2>
          <Link className="link-underline" href="/shop">All five grains</Link>
        </div>
        <div className="related-grid">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
