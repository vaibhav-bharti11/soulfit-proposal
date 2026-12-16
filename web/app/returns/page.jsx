import Link from 'next/link';

export const metadata = {
  title: 'Returns - Soulfit',
  description: 'How returns, replacements and refunds work for orders placed on the Soulfit site.'
};

export default function ReturnsPage() {
  return (
    <main id="main" className="page">
      <div className="prose">
        <div className="prose-head">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}><Link href="/">Soulfit</Link><span>-</span></p>
          <h1>Returns.</h1>
          <span className="micro">SEVEN DAYS, NO POSTAGE</span>
        </div>
        <div className="prose-body">
          <h2>Damaged or wrong</h2>
          <p>If a pouch arrives torn, damp or is not what you ordered, write to <a href="mailto:hello@soulfit.in">hello@soulfit.in</a> within seven days with the order number and a photograph. We send a replacement or refund the pouch, whichever you prefer, and you do not have to post anything back.</p>
          <h2>Changed your mind</h2>
          <p>Unopened pouches can be returned within seven days of delivery for a refund of the goods value. Write to us first and we will arrange the pickup. Return postage is yours in this case, and the original delivery charge is not refunded.</p>
          <h2>Opened pouches</h2>
          <p>Millets are food, so an opened pouch cannot be returned unless it is damaged or the wrong item. If something tastes wrong, tell us anyway. We would rather know and replace it than have you keep a pouch you will not cook.</p>
          <h2>Refunds</h2>
          <p>Refunds are made to the account or UPI handle the payment came from, within five working days of the return being approved. Since every order is paid on delivery, we will ask for those details when we confirm the refund.</p>
          <p><Link href="/shipping">Shipping and delivery</Link> has the timelines and charges.</p>
        </div>
      </div>
    </main>
  );
}
