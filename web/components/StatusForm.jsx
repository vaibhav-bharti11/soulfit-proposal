'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ORDER_STATUSES } from '../lib/validate';

export default function StatusForm({ number, status }) {
  const router = useRouter();
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);

  const set = async (next) => {
    setPending(next);
    setError(null);
    try {
      const response = await fetch('/api/orders/' + number, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.error || 'The status could not be saved.');
        setPending(null);
        return;
      }
      router.refresh();
      setPending(null);
    } catch {
      setError('The status could not be saved.');
      setPending(null);
    }
  };

  return (
    <div>
      <div className="status-form">
        {ORDER_STATUSES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={'status-btn' + (item.id === status ? ' is-current' : '')}
            aria-pressed={item.id === status}
            disabled={pending !== null}
            onClick={() => set(item.id)}
          >
            {pending === item.id ? 'Saving...' : item.label}
          </button>
        ))}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
