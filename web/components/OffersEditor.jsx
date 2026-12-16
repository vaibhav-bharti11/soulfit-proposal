'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const BLANK = {
  id: '',
  name: '',
  code: '',
  scope: 'all',
  discountType: 'percent',
  value: 10,
  startsAt: '',
  endsAt: '',
  minSubtotal: 0,
  usageCap: '',
  perPhoneOnce: false,
  disabled: false,
  productIds: []
};

const STATE_LABEL = {
  active: 'Active',
  scheduled: 'Scheduled',
  expired: 'Expired',
  'used-up': 'Used up',
  disabled: 'Disabled'
};

function localInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function describe(offer) {
  if (offer.discountType === 'percent') return offer.value + '% off';
  if (offer.discountType === 'flat') return '₹' + offer.value + ' off';
  return 'fixed price ₹' + offer.value;
}

function scopeText(offer) {
  if (offer.scope === 'all') return 'All products';
  if (offer.productNames.length === 1) return offer.productNames[0];
  if (offer.scope === 'product') return offer.productNames[0] || 'One product';
  return offer.productNames.length + ' products';
}

export default function OffersEditor({ initialOffers, products }) {
  const router = useRouter();
  const [offers, setOffers] = useState(initialOffers);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function edit(offer) {
    setError('');
    setDraft(
      offer
        ? {
            ...offer,
            startsAt: localInput(offer.startsAt),
            endsAt: localInput(offer.endsAt),
            usageCap: offer.usageCap == null ? '' : offer.usageCap
          }
        : { ...BLANK }
    );
  }

  function set(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function toggleProduct(id) {
    setDraft((current) => {
      const has = current.productIds.includes(id);
      return {
        ...current,
        productIds: has ? current.productIds.filter((item) => item !== id) : [...current.productIds, id]
      };
    });
  }

  function payloadFrom(draftOffer, overrides) {
    return {
      name: draftOffer.name,
      code: draftOffer.code,
      scope: draftOffer.scope,
      discountType: draftOffer.discountType,
      value: draftOffer.value,
      startsAt: draftOffer.startsAt || null,
      endsAt: draftOffer.endsAt || null,
      minSubtotal: draftOffer.minSubtotal,
      usageCap: draftOffer.usageCap === '' ? null : draftOffer.usageCap,
      perPhoneOnce: draftOffer.perPhoneOnce,
      disabled: draftOffer.disabled,
      productIds: draftOffer.productIds,
      ...overrides
    };
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch(draft.id ? '/api/offers/' + draft.id : '/api/offers', {
      method: draft.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadFrom(draft))
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || 'The offer could not be saved.');
      return;
    }
    setOffers(data.offers);
    setDraft(null);
    router.refresh();
  }

  async function remove(offer) {
    if (!window.confirm('Delete ' + offer.name + '? Orders that already used it keep their discount.')) return;
    setBusy(true);
    const response = await fetch('/api/offers/' + offer.id, { method: 'DELETE' });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || 'The offer could not be deleted.');
      return;
    }
    setOffers(data.offers);
    router.refresh();
  }

  async function toggleDisabled(offer) {
    setBusy(true);
    setError('');
    const response = await fetch('/api/offers/' + offer.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadFrom({ ...offer, startsAt: offer.startsAt, endsAt: offer.endsAt }, { disabled: !offer.disabled }))
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || 'That change did not save.');
      return;
    }
    setOffers(data.offers);
    router.refresh();
  }

  return (
    <div className="offer-editor">
      <div className="admin-bar">
        <button type="button" className="admin-save" onClick={() => edit(null)}>New offer</button>
        <span className="micro">{offers.length} {offers.length === 1 ? 'OFFER' : 'OFFERS'}</span>
      </div>

      {error ? <p className="offer-note is-bad">{error}</p> : null}

      {draft ? (
        <form className="offer-form-grid" onSubmit={save}>
          <label>
            <span className="micro">Name</span>
            <input value={draft.name} onChange={(event) => set('name', event.target.value)} required />
          </label>
          <label>
            <span className="micro">Code (leave empty for automatic)</span>
            <input value={draft.code} onChange={(event) => set('code', event.target.value.toUpperCase())} placeholder="Automatic" />
          </label>
          <label>
            <span className="micro">Applies to</span>
            <select value={draft.scope} onChange={(event) => set('scope', event.target.value)}>
              <option value="all">All products</option>
              <option value="products">Chosen products</option>
              <option value="product">One product</option>
            </select>
          </label>
          <label>
            <span className="micro">Discount</span>
            <select value={draft.discountType} onChange={(event) => set('discountType', event.target.value)}>
              <option value="percent">Percentage off</option>
              <option value="flat">Flat amount off</option>
              <option value="price">Fixed price</option>
            </select>
          </label>
          <label>
            <span className="micro">
              {draft.discountType === 'percent' ? 'Percent' : draft.discountType === 'flat' ? 'Rupees off' : 'Price in rupees'}
            </span>
            <input type="number" min="1" value={draft.value} onChange={(event) => set('value', event.target.value)} required />
          </label>
          <label>
            <span className="micro">Starts</span>
            <input type="datetime-local" value={draft.startsAt} onChange={(event) => set('startsAt', event.target.value)} />
          </label>
          <label>
            <span className="micro">Ends</span>
            <input type="datetime-local" value={draft.endsAt} onChange={(event) => set('endsAt', event.target.value)} />
          </label>
          <label>
            <span className="micro">Minimum subtotal</span>
            <input type="number" min="0" value={draft.minSubtotal} onChange={(event) => set('minSubtotal', event.target.value)} />
          </label>
          <label>
            <span className="micro">Usage cap (empty for none)</span>
            <input type="number" min="1" value={draft.usageCap} onChange={(event) => set('usageCap', event.target.value)} />
          </label>

          {draft.scope !== 'all' ? (
            <fieldset className="offer-products">
              <legend className="micro">Products</legend>
              {products.map((product) => (
                <label key={product.id} className="offer-product">
                  <input
                    type={draft.scope === 'product' ? 'radio' : 'checkbox'}
                    name="offer-product"
                    checked={draft.productIds.includes(product.id)}
                    onChange={() => (draft.scope === 'product' ? set('productIds', [product.id]) : toggleProduct(product.id))}
                  />
                  <span>{product.name} · ₹{product.price}</span>
                </label>
              ))}
            </fieldset>
          ) : null}

          <label className="offer-check">
            <input type="checkbox" checked={draft.perPhoneOnce} onChange={(event) => set('perPhoneOnce', event.target.checked)} />
            <span>One use per phone number</span>
          </label>
          <label className="offer-check">
            <input type="checkbox" checked={draft.disabled} onChange={(event) => set('disabled', event.target.checked)} />
            <span>Disabled</span>
          </label>

          <div className="offer-actions">
            <button type="submit" className="admin-save" disabled={busy}>{busy ? 'Saving' : 'Save offer'}</button>
            <button type="button" className="admin-tab" onClick={() => setDraft(null)} disabled={busy}>Cancel</button>
          </div>
        </form>
      ) : null}

      <div className="offer-list">
        {offers.map((offer) => (
          <article className="offer-row" key={offer.id}>
            <div className="offer-main">
              <h3>{offer.name}</h3>
              <span className="micro">
                {offer.code ? offer.code : 'AUTOMATIC'} · {scopeText(offer)} · {describe(offer)}
                {offer.minSubtotal ? ' · min ₹' + offer.minSubtotal : ''}
                {offer.usageCap != null ? ' · ' + offer.used + '/' + offer.usageCap + ' used' : ' · ' + offer.used + ' used'}
                {offer.perPhoneOnce ? ' · once per phone' : ''}
              </span>
            </div>
            <span className={'offer-state is-' + offer.state}>{STATE_LABEL[offer.state] || offer.state}</span>
            <div className="offer-row-actions">
              <button type="button" className="admin-tab" onClick={() => edit(offer)} disabled={busy}>Edit</button>
              <button type="button" className="admin-tab" onClick={() => toggleDisabled(offer)} disabled={busy}>
                {offer.disabled ? 'Enable' : 'Disable'}
              </button>
              <button type="button" className="admin-tab" onClick={() => remove(offer)} disabled={busy}>Delete</button>
            </div>
          </article>
        ))}
        {!offers.length ? <p className="admin-empty">No offers yet. Create one to show a struck-through price on the range.</p> : null}
      </div>
    </div>
  );
}
