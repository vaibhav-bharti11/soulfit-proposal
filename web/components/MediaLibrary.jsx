'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function MediaLibrary({ items }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [alt, setAlt] = useState({});

  async function upload(event) {
    const files = [...(event.target.files || [])];
    if (!files.length) return;
    setError('');
    for (const file of files) {
      setBusy('Uploading ' + file.name);
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/media', { method: 'POST', body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) setError(data.error || 'That upload failed.');
    }
    setBusy('');
    event.target.value = '';
    router.refresh();
  }

  async function remove(item) {
    setError('');
    setBusy('Deleting');
    const response = await fetch('/api/media', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: item.path })
    });
    const data = await response.json().catch(() => ({}));
    setBusy('');
    if (!response.ok) {
      setError(data.error || 'That could not be deleted.');
      return;
    }
    router.refresh();
  }

  async function saveAlt(item) {
    const value = alt[item.path];
    if (value === undefined || value === item.alt) return;
    setBusy('Saving alt text');
    await fetch('/api/media/alt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: item.path, alt: value })
    });
    setBusy('');
    router.refresh();
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 26 }}>
        <button className="admin-save" type="button" onClick={() => inputRef.current && inputRef.current.click()}>
          Upload image
        </button>
        <span className="admin-status">{busy || items.length + ' images in the library'}</span>
        <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" hidden onChange={upload} />
      </div>
      {error ? <p className="admin-status" style={{ color: '#a03228', marginTop: 10 }}>{error}</p> : null}

      <div className="media-grid">
        {items.map((item) => (
          <figure className="media-card" key={item.path}>
            <div className="media-thumb"><img src={item.url} alt={item.alt || ''} loading="lazy" /></div>
            <figcaption>
              <code>{item.path}</code>
              <span className="admin-status">{item.width ? item.width + '×' + item.height + ' · ' : ''}{Math.round(item.bytes / 1024)} KB</span>
              <input
                className="admin-block-input"
                placeholder="Alt text"
                defaultValue={item.alt}
                onChange={(event) => setAlt((current) => ({ ...current, [item.path]: event.target.value }))}
                onBlur={() => saveAlt(item)}
              />
              <span className="media-actions">
                <span className="admin-status">{item.usedIn ? 'Used in ' + item.usedIn + ' place' + (item.usedIn === 1 ? '' : 's') : 'Not used'}</span>
                <button type="button" className="admin-tab" onClick={() => remove(item)}>Delete</button>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
