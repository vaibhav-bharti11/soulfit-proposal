import Link from 'next/link';
import AddToCart from './AddToCart';
import { inr } from '../lib/products';
import { mediaUrl } from '../lib/media';
import Img from './Img';

export default function ProductCard({ product }) {
  const soldOut = product.stock < 1;
  return (
    <article className={`product-card${soldOut ? ' is-soldout' : ''}`}>
      <Link href={`/shop/${product.slug}`} className="product-card-media">
        <Img src={mediaUrl(product.image)} alt={product.imageAlt} productSlug={product.slug} crop="product.card" loading="lazy" />
        {soldOut && <span className="stock-flag">Out of stock</span>}
      </Link>
      <div className="product-card-body">
        <div className="product-card-head">
          <Link href={`/shop/${product.slug}`} className="product-card-name">
            <h3>{product.name}</h3>
            <span className="micro">{product.local}</span>
          </Link>
          <span className="product-card-price">
            {product.offer ? (
              <>
                <s className="price-was">{inr(product.price)}</s>
                <span className="price-now">{inr(product.offer.price)}</span>
                <em className="offer-name">{product.offer.name}</em>
              </>
            ) : (
              inr(product.price)
            )}
          </span>
        </div>
        <p className="product-card-note">{product.tagline}</p>
        <div className="product-card-foot">
          <span className="micro">{product.weight} · {product.kind}</span>
          <AddToCart product={product} compact />
        </div>
      </div>
    </article>
  );
}
