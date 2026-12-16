import Link from 'next/link';
import { currentAdmin } from '../../../../lib/auth';
import { notFound, redirect } from 'next/navigation';
import AdminNav from '../../../../components/AdminNav';
import StatusForm from '../../../../components/StatusForm';
import { getOrder, listOrders, listMessages } from '../../../../lib/repo';
import { inr } from '../../../../lib/products';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { number } = await params;
  return { title: 'Order ' + String(number).toUpperCase() + ' - Soulfit desk', robots: { index: false } };
}

function longDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

export default async function AdminOrderPage({ params }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const { number } = await params;
  const [order, orders, messages] = await Promise.all([getOrder(number), listOrders(), listMessages()]);
  if (!order) notFound();

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>
              <Link href="/admin">ORDERS</Link> · {order.number}
            </p>
            <h1>{order.number}</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>PLACED {longDate(order.createdAt).toUpperCase()}</p>
        </div>
        <AdminNav active="orders" orders={orders.length} messages={messages.length} />

        <div className="admin-detail">
          <div>
            <div className="admin-block">
              <h2>Items</h2>
              <ul className="confirm-items" style={{ margin: 0 }}>
                {order.items.map((item) => (
                  <li key={item.slug}>
                    <span>{item.qty} × {item.name}<br /><span className="micro" style={{ opacity: .55 }}>{item.weight} · {inr(item.price)} each</span></span>
                    <span>{inr(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="sum-row"><span>Subtotal</span><span>{inr(order.subtotal)}</span></div>
              {order.discount > 0 && (
                <div className="sum-row sum-offer">
                  <span>{order.offer ? order.offer.name : 'Offer'}{order.offer && order.offer.code ? ' · ' + order.offer.code : ''}</span>
                  <span>-{inr(order.discount)}</span>
                </div>
              )}
              <div className="sum-row"><span>Delivery</span><span>{order.delivery === 0 ? 'Free' : inr(order.delivery)}</span></div>
              <div className="sum-row total"><span>Total, pay on delivery</span><span>{inr(order.total)}</span></div>
            </div>
            <div className="admin-block">
              <h2>Delivery address</h2>
              <dl className="kv">
                <dt>Name</dt><dd>{order.customer.name}</dd>
                <dt>Phone</dt><dd>{order.customer.phone}</dd>
                <dt>Email</dt><dd>{order.customer.email}</dd>
                <dt>Address</dt>
                <dd>
                  {order.address.line1}
                  {order.address.line2 ? <><br />{order.address.line2}</> : null}
                  <br />{order.address.city}, {order.address.state} {order.address.pin}
                </dd>
                <dt>Notes</dt><dd>{order.notes || 'None'}</dd>
              </dl>
            </div>
          </div>
          <div>
            <div className="admin-block">
              <h2>Status</h2>
              <StatusForm number={order.number} status={order.status} />
              <p className="micro" style={{ opacity: .55, marginTop: 16 }}>
                {order.updatedAt ? 'LAST CHANGE ' + longDate(order.updatedAt).toUpperCase() : 'NOT CHANGED SINCE THE ORDER CAME IN'}
              </p>
            </div>
            <div className="admin-block">
              <h2>What happens next</h2>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: 'rgba(39,34,26,.8)' }}>
                Call {order.customer.phone} to confirm the address, then mark the order confirmed and
                pack it. Nothing is charged before delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
