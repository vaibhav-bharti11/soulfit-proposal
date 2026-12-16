import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder } from '../../../lib/repo';
import { inr } from '../../../lib/products';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { number } = await params;
  return { title: 'Order ' + String(number).toUpperCase() + ' - Soulfit' };
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

export default async function OrderPage({ params }) {
  const { number } = await params;
  const order = await getOrder(number);
  if (!order) notFound();

  const placed = formatDate(order.createdAt);
  const first = order.customer.name.split(' ')[0];

  return (
    <main id="main" className="page">
      <section className="confirm">
        <div>
          <div className="confirm-mark">
            <span aria-hidden="true">✓</span>
            <p className="micro">ORDER PLACED</p>
          </div>
          <h1>Thank you, {first}.</h1>
          <p className="confirm-lead">
            Your order is with us. We will call you on {order.customer.phone} to confirm the address
            before the parcel leaves, usually within one working day.
          </p>
          <div className="confirm-number">
            <span className="micro">ORDER NUMBER</span>
            <b>{order.number}</b>
          </div>
          <div className="confirm-number" style={{ borderTop: 0 }}>
            <span className="micro">PLACED</span>
            <span style={{ fontSize: 14 }}>{placed}</span>
          </div>
          <p className="confirm-lead" style={{ marginTop: 26 }}>
            Keep the order number handy if you write to us about this order. We have the details on
            our desk, and we will call the number above to confirm them before anything is packed.
          </p>
          <div style={{ display: 'flex', gap: 20, marginTop: 26, flexWrap: 'wrap' }}>
            <Link className="link-underline" href="/shop">Keep shopping</Link>
            <Link className="link-underline" href="/shipping">Shipping and returns</Link>
          </div>
        </div>
        <aside className="confirm-card" aria-label="Order summary">
          <h2>What you ordered</h2>
          <ul className="confirm-items">
            {order.items.map((item) => (
              <li key={item.slug}>
                <span>{item.qty} × {item.name}<br /><span className="micro" style={{ opacity: .55 }}>{item.weight}</span></span>
                <span>{inr(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="sum-row"><span>Subtotal</span><span>{inr(order.subtotal)}</span></div>
          {order.discount > 0 && (
            <div className="sum-row sum-offer"><span>{order.offer ? order.offer.name : 'Offer'}</span><span>-{inr(order.discount)}</span></div>
          )}
          <div className="sum-row"><span>Delivery</span><span>{order.delivery === 0 ? 'Free' : inr(order.delivery)}</span></div>
          <div className="sum-row total"><span>Total, pay on delivery</span><span>{inr(order.total)}</span></div>
          <div className="confirm-address">
            <p className="micro" style={{ marginBottom: 8 }}>DELIVERING TO</p>
            {order.customer.name}<br />
            {order.address.line1}<br />
            {order.address.line2 && <>{order.address.line2}<br /></>}
            {order.address.city}, {order.address.state} {order.address.pin}<br />
            {order.customer.phone}
            {order.notes && <><br /><span style={{ opacity: .7 }}>Note: {order.notes}</span></>}
          </div>
        </aside>
      </section>
      <section className="confirm-next">
        <h2>What happens next</h2>
        <div className="steps">
          <div>
            <span className="micro">01 - TODAY</span>
            <p>Your order is logged on our desk with the number above.</p>
          </div>
          <div>
            <span className="micro">02 - NEXT WORKING DAY</span>
            <p>We call to confirm the address, then pack the pouches the same day.</p>
          </div>
          <div>
            <span className="micro">03 - ON DELIVERY</span>
            <p>Three to five working days depending on the PIN code. You pay on delivery.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
