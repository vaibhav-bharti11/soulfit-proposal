'use client';

import { useMemo, useState } from 'react';
import ProductCard from './ProductCard';

const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'whole', label: 'Whole millet' },
  { id: 'flour', label: 'Flour' },
  { id: 'instock', label: 'In stock' }
];

export default function ShopGrid({ products }) {
  const [filter, setFilter] = useState('all');

  const shown = useMemo(() => {
    if (filter === 'whole') return products.filter((p) => p.kind === 'Whole millet');
    if (filter === 'flour') return products.filter((p) => p.kind === 'Flour');
    if (filter === 'instock') return products.filter((p) => p.stock > 0);
    return products;
  }, [filter, products]);

  return (
    <>
      <div className="shop-bar">
        <h2>{shown.length} {shown.length === 1 ? 'grain' : 'grains'} on the shelf</h2>
        <div className="filters" role="group" aria-label="Filter the range">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter${filter === item.id ? ' is-active' : ''}`}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="shop-grid" id="range-grid">
        {shown.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </>
  );
}
