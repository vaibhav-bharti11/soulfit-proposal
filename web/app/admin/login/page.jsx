'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || 'That did not work. Try again.');
      return;
    }
    router.push('/admin');
    router.refresh();
  }

  return (
    <main id="main" className="page">
      <div className="admin" style={{ maxWidth: 460 }}>
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Sign in</h1>
          </div>
        </div>
        <form className="admin-form" onSubmit={submit}>
          <div className="admin-form-row">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="admin-form-row">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error ? <p className="admin-status" style={{ color: '#a03228' }}>{error}</p> : null}
          <div className="admin-form-actions">
            <button className="admin-save" type="submit" disabled={busy}>
              {busy ? 'Signing in' : 'Sign in'}
            </button>
            <span className="admin-status">The shop and its orders are behind this door.</span>
          </div>
        </form>
      </div>
    </main>
  );
}
