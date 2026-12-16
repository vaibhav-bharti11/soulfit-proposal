'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const FIELDS = [
  ['site.deliveryThreshold', 'Free delivery from, rupees', 'number'],
  ['site.deliveryFee', 'Delivery fee, rupees', 'number'],
  ['site.currencySymbol', 'Currency symbol', 'text'],
  ['site.contactEmail', 'Contact email', 'email'],
  ['site.contactPhone', 'Contact phone', 'text'],
  ['site.address', 'Address', 'text'],
  ['site.socialInstagram', 'Instagram link', 'text'],
  ['site.socialFacebook', 'Facebook link', 'text'],
  ['site.socialTwitter', 'X link', 'text']
];

export default function SettingsForm({ settings }) {
  const router = useRouter();
  const [form, setForm] = useState(() => {
    const start = {};
    for (const [key] of FIELDS) start[key] = settings[key] || '';
    return start;
  });
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  async function save(event) {
    event.preventDefault();
    setState('saving');
    setError('');
    const response = await fetch('/api/settings', {
      method: 'POST',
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
      {FIELDS.map(([key, label, type]) => (
        <div className="admin-form-row" key={key}>
          <label htmlFor={key}>{label}</label>
          <input id={key} type={type} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} />
        </div>
      ))}
      {error ? <p className="admin-status" style={{ color: '#a03228' }}>{error}</p> : null}
      <div className="admin-form-actions">
        <button className="admin-save" type="submit" disabled={state === 'saving'}>{state === 'saving' ? 'Saving' : 'Save settings'}</button>
        <span className="admin-status">{state === 'saved' ? 'Saved to the database' : 'The delivery rule and contact details the site uses.'}</span>
      </div>
    </form>
  );
}
