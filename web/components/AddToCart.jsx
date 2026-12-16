'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from './CartProvider';
import Quantity from './Quantity';
import { inr } from '../lib/products';

export default function AddToCart({ product, compact = false }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  if (compact) {
    return (
      <button
        type="button"
        className="card-add"
        disabled={soldOut}
        onClick={() => {
          if (add(product.slug, 1)) {
            setAdded(true);
            setTimeout(() => setAdded(false), 2200);
          }
        }}
      >
        {soldOut ? 'Out of stock' : added ? 'Added ✓' : `Add · ${inr(product.price)}`}
      </button>
    );
  }

  return (
    <div className="buy">
      <div className="buy-row">
        <Quantity value={qty} max={Math.max(1, Math.min(20, product.stock))} onChange={setQty} label="Quantity" />
        <button
          type="button"
          className="buy-button"
          disabled={soldOut}
          onClick={() => {
            if (add(product.slug, qty)) {
              setAdded(true);
              setTimeout(() => setAdded(false), 4000);
            }
          }}
        >
          {soldOut ? 'Out of stock' : 'Add to cart'}
        </button>
      </div>
      <p className="buy-note" role="status">
        {soldOut
          ? 'This lot has sold through. The next harvest arrives in the new year.'
          : added
            ? <>
                {qty} × {product.name} in your cart. <Link href="/cart">View cart →</Link>
              </>
            : `Free delivery over ${inr(799)}. Pay on delivery.`}
      </p>
    </div>
  );
}
