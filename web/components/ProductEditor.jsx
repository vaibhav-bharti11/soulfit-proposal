'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProductEditor({ product }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: product.name,
    localName: product.local,
    latin: product.latin,
    kind: product.kind,
    weightLabel: product.weight,
    price: String(product.price),
    stock: String(product.stock),
    tagline: product.tagline,
    summary: product.summary,
    imagePath: product.image,
    imageAlt: product.imageAlt
  });
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  function set(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function save(event) {
    event.preventDefault();
    setState('saving');
    setError('');
    const response = await fetch('/api/products/' + product.slug, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setState('idle');
      setError(data.error || 'That did not save.');
      return;
    }
    setState('saved');
    router.refresh();
    setTimeout(() => setState('idle'), 1800);
  }

  return (
    <form className="admin-form" onSubmit={save}>
      <div className="admin-form-grid">
        <div className="admin-form-row">
          <label htmlFor="name">Name</label>
          <input id="name" value={form.name} onChange={set('name')} />
        </div>
        <div className="admin-form-row">
          <label htmlFor="localName">Local name</label>
          <input id="localName" value={form.localName} onChange={set('localName')} />
        </div>
      </div>
      <div className="admin-form-grid">
        <div className="admin-form-row">
          <label htmlFor="kind">Kind</label>
          <input id="kind" value={form.kind} onChange={set('kind')} />
        </div>
        <div className="admin-form-row">
          <label htmlFor="weightLabel">Weight</label>
          <input id="weightLabel" value={form.weightLabel} onChange={set('weightLabel')} />
        </div>
      </div>
      <div className="admin-form-grid">
        <div className="admin-form-row">
          <label htmlFor="price">Price, rupees</label>
          <input id="price" inputMode="numeric" value={form.price} onChange={set('price')} />
        </div>
        <div className="admin-form-row">
          <label htmlFor="stock">Stock, pouches</label>
          <input id="stock" inputMode="numeric" value={form.stock} onChange={set('stock')} />
        </div>
      </div>
      <div className="admin-form-row">
        <label htmlFor="tagline">Tagline</label>
        <input id="tagline" value={form.tagline} onChange={set('tagline')} />
      </div>
      <div className="admin-form-row">
        <label htmlFor="summary">Summary</label>
        <textarea id="summary" value={form.summary} onChange={set('summary')} />
      </div>
      <div className="admin-form-grid">
        <div className="admin-form-row">
          <label htmlFor="imagePath">Image path</label>
          <input id="imagePath" value={form.imagePath} onChange={set('imagePath')} />
        </div>
        <div className="admin-form-row">
          <label htmlFor="imageAlt">Image alt</label>
          <input id="imageAlt" value={form.imageAlt} onChange={set('imageAlt')} />
        </div>
      </div>
      <div className="admin-form-row">
        <label htmlFor="latin">Botanical name</label>
        <input id="latin" value={form.latin} onChange={set('latin')} />
      </div>
      {error ? <p className="admin-status" style={{ color: '#a03228' }}>{error}</p> : null}
      <div className="admin-form-actions">
        <button className="admin-save" type="submit" disabled={state === 'saving'}>
          {state === 'saving' ? 'Saving' : 'Save product'}
        </button>
        <span className="admin-status">
          {state === 'saved' ? 'Saved to the database' : 'Stock at zero shows the pouch as sold out.'}
        </span>
      </div>
    </form>
  );
}
