'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const AREAS = [
  { area: 'header', column: 'main', title: 'Header menu' },
  { area: 'footer', column: 'explore', title: 'Footer, Explore column' },
  { area: 'footer', column: 'soulfit', title: 'Footer, Soulfit column' }
];

function Row({ item, area, column }) {
  const router = useRouter();
  const [label, setLabel] = useState(item.label);
  const [href, setHref] = useState(item.href);
  const [state, setState] = useState('idle');

  async function save() {
    if (label === item.label && href === item.href) return;
    setState('saving');
    const response = await fetch('/api/nav', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, area, column, label, href, position: item.position })
    });
    setState(response.ok ? 'saved' : 'error');
    if (response.ok) router.refresh();
    setTimeout(() => setState('idle'), 1500);
  }

  async function remove() {
    setState('saving');
    await fetch('/api/nav', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id })
    });
    router.refresh();
  }

  return (
    <div className="admin-list-row" style={{ gridTemplateColumns: '1fr 1fr auto auto' }}>
      <input className="admin-block-input" value={label} onChange={(event) => setLabel(event.target.value)} onBlur={save} />
      <input className="admin-block-input" value={href} onChange={(event) => setHref(event.target.value)} onBlur={save} />
      <span className="admin-status">{state === 'saved' ? 'Saved' : state === 'saving' ? 'Saving' : state === 'error' ? 'Not saved' : ''}</span>
      <button type="button" className="admin-tab" onClick={remove}>Remove</button>
    </div>
  );
}

function AddRow({ area, column, next }) {
  const router = useRouter();
  const [label, setLabel] = useState('');
  const [href, setHref] = useState('');

  async function add() {
    if (!label.trim() || !href.trim()) return;
    await fetch('/api/nav', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ area, column, label, href, position: next })
    });
    setLabel('');
    setHref('');
    router.refresh();
  }

  return (
    <div className="admin-list-row" style={{ gridTemplateColumns: '1fr 1fr auto', borderBottom: 0 }}>
      <input className="admin-block-input" placeholder="New label" value={label} onChange={(event) => setLabel(event.target.value)} />
      <input className="admin-block-input" placeholder="/link" value={href} onChange={(event) => setHref(event.target.value)} />
      <button type="button" className="admin-save" onClick={add}>Add</button>
    </div>
  );
}

export default function NavEditor({ nav }) {
  return (
    <div>
      {AREAS.map((group) => {
        const items = (nav[group.area] && nav[group.area][group.column]) || [];
        return (
          <section key={group.area + group.column} style={{ marginTop: 34 }}>
            <h2 style={{ fontSize: 20, borderTop: '1px solid var(--line)', paddingTop: 14 }}>{group.title}</h2>
            <p className="admin-status" style={{ margin: '6px 0 10px' }}>{items.length} items, in this order</p>
            {items.map((item) => (
              <Row key={item.id} item={item} area={group.area} column={group.column} />
            ))}
            <AddRow area={group.area} column={group.column} next={items.length} />
          </section>
        );
      })}
    </div>
  );
}
