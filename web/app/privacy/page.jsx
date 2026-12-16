import Link from 'next/link';

export const metadata = {
  title: 'Privacy - Soulfit',
  description: 'What Soulfit collects when you order, why, and how to have it removed.'
};

export default function PrivacyPage() {
  return (
    <main id="main" className="page">
      <div className="prose">
        <div className="prose-head">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}><Link href="/">Soulfit</Link><span>-</span></p>
          <h1>Privacy.</h1>
          <span className="micro">LAST UPDATED 1 DECEMBER 2026</span>
        </div>
        <div className="prose-body">
          <h2>What we collect</h2>
          <p>When you place an order we record your name, phone number, email, delivery address and any note you leave for the courier. When you write through the contact page we record your name, email, subject and message.</p>
          <p>Your cart lives in your own browser. It is not sent to us until you place an order.</p>
          <h2>Why we keep it</h2>
          <p>To confirm and deliver the order, to answer you if something goes wrong, and to keep the record an Indian business is expected to keep for sales. We do not sell it, and we do not send marketing mail to the address you order with.</p>
          <h2>Who sees it</h2>
          <p>The Soulfit team, and the courier that carries the parcel, which receives the name, address and phone number it needs to deliver. Nobody else.</p>
          <h2>How long</h2>
          <p>Order records are kept for eight years, which is the ordinary period for sales records. Contact messages are deleted after a year unless they relate to an order.</p>
          <h2>Your say</h2>
          <p>Write to <a href="mailto:hello@soulfit.in">hello@soulfit.in</a> to ask what we hold about you, to correct it, or to have it removed where we are not required to keep it. We answer within seven days.</p>
          <p>There are no advertising cookies on this site and no third-party analytics script. See <Link href="/terms">terms</Link> for the rest.</p>
        </div>
      </div>
    </main>
  );
}
