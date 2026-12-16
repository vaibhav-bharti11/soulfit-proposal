'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function Row({ page, block }) {
  const router = useRouter();
  const [value, setValue] = useState(block.value);
  const [state, setState] = useState('idle');

  async function save() {
    if (value === block.value) return;
    setState('saving');
    const response = await fetch('/api/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page, blockKey: block.key, value })
    });
    if (!response.ok) {
      setState('error');
      return;
    }
    setState('saved');
    router.refresh();
    setTimeout(() => setState('idle'), 1600);
  }

  return (
    <div className="admin-block-row">
      <code>{block.key}</code>
      <div>
        {block.value.length > 90 ? (
          <textarea className="admin-block-input" value={value} onChange={(event) => setValue(event.target.value)} onBlur={save} rows={3} />
        ) : (
          <input className="admin-block-input" value={value} onChange={(event) => setValue(event.target.value)} onBlur={save} />
        )}
        <p className="admin-status" style={{ marginTop: 6 }}>
          {state === 'saving' ? 'Saving' : state === 'saved' ? 'Saved' : state === 'error' ? 'Not saved' : '\u00a0'}
        </p>
      </div>
    </div>
  );
}

export default function BlockEditor({ page, blocks }) {
  return (
    <div style={{ marginTop: 10 }}>
      {blocks.map((block) => (
        <Row key={block.key} page={page} block={block} />
      ))}
    </div>
  );
}
