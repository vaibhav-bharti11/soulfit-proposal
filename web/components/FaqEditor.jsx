'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function Row({ item, index, items }) {
  const router = useRouter();
  const [question, setQuestion] = useState(item.question);
  const [answer, setAnswer] = useState(item.answer);
  const [state, setState] = useState('idle');

  async function save() {
    if (question === item.question && answer === item.answer) return;
    setState('saving');
    const response = await fetch('/api/faq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, question, answer, position: item.position })
    });
    setState(response.ok ? 'saved' : 'error');
    if (response.ok) router.refresh();
    setTimeout(() => setState('idle'), 1500);
  }

  async function move(direction) {
    const neighbour = items[index + direction];
    if (!neighbour) return;
    const post = (row, position) =>
      fetch('/api/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: row.id, question: row.question, answer: row.answer, position })
      });
    await post(item, neighbour.position);
    await post(neighbour, item.position);
    router.refresh();
  }

  async function remove() {
    await fetch('/api/faq', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id })
    });
    router.refresh();
  }

  return (
    <div style={{ borderTop: '1px solid var(--hair)', padding: '16px 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
        <input className="admin-block-input" value={question} onChange={(event) => setQuestion(event.target.value)} onBlur={save} />
        <span style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="admin-tab" onClick={() => move(-1)} disabled={index === 0}>Up</button>
          <button type="button" className="admin-tab" onClick={() => move(1)} disabled={index === items.length - 1}>Down</button>
          <button type="button" className="admin-tab" onClick={remove}>Delete</button>
        </span>
      </div>
      <textarea className="admin-block-input" style={{ marginTop: 8, minHeight: 74 }} value={answer} onChange={(event) => setAnswer(event.target.value)} onBlur={save} />
      <p className="admin-status">{state === 'saved' ? 'Saved' : state === 'saving' ? 'Saving' : state === 'error' ? 'Not saved' : '\u00a0'}</p>
    </div>
  );
}

function AddFaq({ next }) {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  async function add() {
    if (!question.trim() || !answer.trim()) return;
    await fetch('/api/faq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer, position: next })
    });
    setQuestion('');
    setAnswer('');
    router.refresh();
  }

  return (
    <div style={{ marginTop: 22, borderTop: '1px solid var(--line)', paddingTop: 18 }}>
      <input className="admin-block-input" placeholder="New question" value={question} onChange={(event) => setQuestion(event.target.value)} />
      <textarea className="admin-block-input" style={{ marginTop: 8, minHeight: 74 }} placeholder="Answer" value={answer} onChange={(event) => setAnswer(event.target.value)} />
      <button type="button" className="admin-save" style={{ marginTop: 10 }} onClick={add}>Add question</button>
    </div>
  );
}

export default function FaqEditor({ items }) {
  return (
    <div style={{ marginTop: 26 }}>
      {items.map((item, index) => (
        <Row key={item.id} item={item} index={index} items={items} />
      ))}
      <AddFaq next={items.length} />
    </div>
  );
}
