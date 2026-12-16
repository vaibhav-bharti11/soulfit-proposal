import Link from 'next/link';

export const metadata = { title: 'Not found - Soulfit' };

export default function NotFound() {
  return (
    <main id="main" className="page">
      <div className="notfound">
        <p className="eyebrow">404</p>
        <h1>That page is not on the shelf.</h1>
        <p>The link may be old, or the grain may have sold through and the page moved. The range and the journal are both where they should be.</p>
        <div style={{ display: 'flex', gap: 22, marginTop: 30, flexWrap: 'wrap' }}>
          <Link className="link-underline" href="/shop">The range</Link>
          <Link className="link-underline" href="/journal">The journal</Link>
          <Link className="link-underline" href="/">Home</Link>
        </div>
      </div>
    </main>
  );
}
