'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ArticleEditor({ article }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: article.title,
    dek: article.dek,
    readingTime: article.reading,
    imagePath: article.image,
    imageAlt: article.imageAlt,
    body: article.body
      .map((block) => (block.type === 'h2' ? '## ' + block.text : block.text))
      .join('\n\n')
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
    const response = await fetch('/api/journal/' + article.slug, {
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
      <div className="admin-form-row">
        <label htmlFor="title">Title</label>
        <input id="title" value={form.title} onChange={set('title')} />
      </div>
      <div className="admin-form-row">
        <label htmlFor="dek">Standfirst</label>
        <textarea id="dek" value={form.dek} onChange={set('dek')} rows={3} />
      </div>
      <div className="admin-form-grid">
        <div className="admin-form-row">
          <label htmlFor="readingTime">Reading time</label>
          <input id="readingTime" value={form.readingTime} onChange={set('readingTime')} />
        </div>
        <div className="admin-form-row">
          <label htmlFor="imagePath">Image path</label>
          <input id="imagePath" value={form.imagePath} onChange={set('imagePath')} />
        </div>
      </div>
      <div className="admin-form-row">
        <label htmlFor="imageAlt">Image alt</label>
        <input id="imageAlt" value={form.imageAlt} onChange={set('imageAlt')} />
      </div>
      <div className="admin-form-row">
        <label htmlFor="body">Body - blank line between paragraphs, ## for a heading</label>
        <textarea id="body" value={form.body} onChange={set('body')} rows={18} />
      </div>
      {error ? <p className="admin-status" style={{ color: '#a03228' }}>{error}</p> : null}
      <div className="admin-form-actions">
        <button className="admin-save" type="submit" disabled={state === 'saving'}>
          {state === 'saving' ? 'Saving' : 'Save article'}
        </button>
        <span className="admin-status">{state === 'saved' ? 'Saved to the database' : '\u00a0'}</span>
      </div>
    </form>
  );
}
