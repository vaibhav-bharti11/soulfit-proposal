'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEditable } from './EditProvider';
import { CROPS } from '../lib/media';
import { watchImage } from '../lib/hover-slots';

export default function Img({ src, alt, page, blockKey, productSlug, crop = 'home.hero', className, style, loading, fetchPriority, sizes }) {
  const { editable } = useEditable();
  const router = useRouter();
  const inputRef = useRef(null);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hot, setHot] = useState(null);
  const imgRef = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editable || !imgRef.current) return undefined;
    return watchImage(imgRef.current, setHot);
  }, [editable]);

  const image = (
    <img
      ref={imgRef}
      src={src}
      alt={alt || ''}
      className={className}
      style={style}
      loading={loading}
      fetchPriority={fetchPriority}
      sizes={sizes}
    />
  );

  const editableSlot = editable && (productSlug || (page && blockKey));
  if (!editableSlot) return image;

  const ratio = (CROPS[crop] || CROPS['home.hero']).ratio;
  const label = (CROPS[crop] || CROPS['home.hero']).label;

  function choose(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setError('');
    const reader = new FileReader();
    reader.onload = () => setPending({ file, url: String(reader.result) });
    reader.readAsDataURL(file);
  }

  async function save() {
    if (!pending) return;
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', pending.file);
      form.append('alt', alt || '');
      const upload = await fetch('/api/media', { method: 'POST', body: form });
      const uploaded = await upload.json().catch(() => ({}));
      if (!upload.ok) throw new Error(uploaded.error || 'Upload failed.');

      const save = productSlug
        ? await fetch('/api/products/' + productSlug, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imagePath: uploaded.asset.path, imageAlt: alt || uploaded.asset.alt || '' })
          })
        : await fetch('/api/content', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ page, blockKey, value: uploaded.asset.path, kind: 'image' })
          });
      const saved = await save.json().catch(() => ({}));
      if (!save.ok) throw new Error(saved.error || 'Could not point the page at that image.');

      setPending(null);
      setBusy(false);
      router.refresh();
    } catch (problem) {
      setBusy(false);
      setError(problem.message || 'That did not save.');
    }
  }

  return (
    <span className="img-slot">
      {image}
      <button type="button" className={"img-edit" + (hot || busy ? " is-visible" : "")} style={hot ? { left: Math.min(hot.x + 18, window.innerWidth - 150), top: Math.min(hot.y + 18, window.innerHeight - 52) } : undefined} onClick={() => inputRef.current && inputRef.current.click()} title="Replace image" aria-label="Replace image">
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 20h4l10-10-4-4L4 16v4z" />
          <path d="M13.5 6.5l4 4" />
        </svg>
        <span>Replace</span>
      </button>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" hidden onChange={choose} />

      {pending ? (
        <span className="img-preview" role="dialog" aria-label="Preview the new image">
          <span className="img-preview-inner">
            <span className="img-preview-crop" style={{ aspectRatio: String(ratio) }}>
              <img src={pending.url} alt="" />
            </span>
            <span className="img-preview-meta">
              <b>{label}</b>
              <span>{pending.file.name}</span>
              <span>{Math.round(pending.file.size / 1024)} KB</span>
              {error ? <em>{error}</em> : null}
              <span className="img-preview-actions">
                <button type="button" className="admin-save" onClick={save} disabled={busy}>{busy ? 'Saving' : 'Use this image'}</button>
                <button type="button" className="admin-tab" onClick={() => setPending(null)} disabled={busy}>Cancel</button>
              </span>
            </span>
          </span>
        </span>
      ) : null}
    </span>
  );
}
