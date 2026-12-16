'use client';

import Link from 'next/link';

export default function SiteFooter({ columns = {}, image = '/assets/gen-footer.webp', imageAlt = 'Millet grain heads in golden evening light' }) {
  return (
    <footer>
      <div className="footer-main section">
        <h3>A thoughtful digital home<br />for Soulfit.</h3>
        {(columns.explore || []).length ? (
          <div>
            <span className="micro">EXPLORE</span>
            {columns.explore.map((item) => (
              <Link key={item.id || item.href} href={item.href}>{item.label}</Link>
            ))}
          </div>
        ) : null}
        {(columns.soulfit || []).length ? (
          <div>
            <span className="micro">SOULFIT</span>
            {columns.soulfit.map((item) => (
              <Link key={item.id || item.href} href={item.href}>{item.label}</Link>
            ))}
            <button type="button" onClick={() => window.print()}>Print this page ↗</button>
          </div>
        ) : null}
      </div>
      <div className="footer-note section micro">
        <span>SOULFIT · HEALTH AND WELLNESS FORUM</span>
        <p>Millets, everyday cooking and a home for health and wellness.</p>
      </div>
      <div className="footer-image">
        <img src={image} alt={imageAlt} loading="lazy" />
        <span className="footer-word">SOULFIT</span>
        <div className="footer-bar glass micro">
          <span>© 2026 SOULFIT</span>
          <span className="footer-legal">
            <Link href="/privacy">PRIVACY</Link>
            <Link href="/terms">TERMS</Link>
            <Link href="/returns">RETURNS</Link>
          </span>
          <Link href="/">BACK TO TOP ↑</Link>
        </div>
      </div>
    </footer>
  );
}
