'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const PAGES = ['home', 'shop', 'story', 'journal', 'contact', 'faq'];

function Row({ row }) {
  const router = useRouter();
  const [title, setTitle] = useState(row.title);
  const [description, setDescription] = useState(row.description);
  const [ogImagePath, setOgImagePath] = useState(row.ogImagePath || '');
  const [state, setState] = useState('idle');

  async function save() {
    setState('saving');
    const response = await fetch('/api/seo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageKey: row.pageKey, title, description, ogImagePath })
    });
    setState(response.ok ? 'saved' : 'error');
    if (response.ok) router.refresh();
    setTimeout(() => setState('idle'), 1500);
  }

  return (
    <section style={{ marginTop: 28, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
      <h2 style={{ fontSize: 18 }}>{row.pageKey}</h2>
      <div className="admin-form-row" style={{ marginTop: 10 }}>
        <label htmlFor={'title-' + row.pageKey}>Title</label>
        <input id={'title-' + row.pageKey} className="admin-block-input" value={title} onChange={(event) => setTitle(event.target.value)} onBlur={save} />
      </div>
      <div className="admin-form-row" style={{ marginTop: 10 }}>
        <label htmlFor={'desc-' + row.pageKey}>Description</label>
        <textarea id={'desc-' + row.pageKey} className="admin-block-input" style={{ minHeight: 64 }} value={description} onChange={(event) => setDescription(event.target.value)} onBlur={save} />
      </div>
      <div className="admin-form-row" style={{ marginTop: 10 }}>
        <label htmlFor={'og-' + row.pageKey}>OG image path</label>
        <input id={'og-' + row.pageKey} className="admin-block-input" value={ogImagePath} onChange={(event) => setOgImagePath(event.target.value)} onBlur={save} />
      </div>
      <p className="admin-status">{state === 'saved' ? 'Saved' : state === 'saving' ? 'Saving' : state === 'error' ? 'Not saved' : '\u00a0'}</p>
    </section>
  );
}

export default function SeoEditor({ rows }) {
  const byPage = new Map(rows.map((row) => [row.pageKey, row]));
  return (
    <div style={{ marginTop: 10 }}>
      {PAGES.map((pageKey) => (
        <Row key={pageKey} row={byPage.get(pageKey) || { pageKey, title: '', description: '', ogImagePath: '' }} />
      ))}
    </div>
  );
}
