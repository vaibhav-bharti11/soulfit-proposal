import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentAdmin } from '../../lib/auth';
import AdminNav from '../../components/AdminNav';
import { listOrders, listMessages } from '../../lib/repo';
import { inr } from '../../lib/products';
import { ORDER_STATUSES } from '../../lib/validate';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Orders - Soulfit desk', robots: { index: false } };

function shortDate(iso) {
  return new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' });
}

export default async function AdminPage({ searchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const params = await searchParams;
  const filter = typeof params.status === 'string' ? params.status : 'all';
  const [orders, messages] = await Promise.all([listOrders(), listMessages()]);
  const shown = filter === 'all' ? orders : orders.filter((order) => order.status === filter);

  const open = orders.filter((order) => order.status !== 'delivered' && order.status !== 'cancelled');
  const value = open.reduce((sum, order) => sum + order.total, 0);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Orders</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>PAY ON DELIVERY · {orders.length} IN TOTAL</p>
        </div>
        <AdminNav active="orders" orders={orders.length} messages={messages.length} />

        <dl className="stat-row">
          <div className="stat"><dt>Open orders</dt><dd>{open.length}</dd></div>
          <div className="stat"><dt>Value open</dt><dd>{inr(value)}</dd></div>
          <div className="stat"><dt>Delivered</dt><dd>{orders.filter((o) => o.status === 'delivered').length}</dd></div>
          <div className="stat"><dt>Unread messages</dt><dd>{messages.filter((m) => !m.read).length}</dd></div>
        </dl>

        <div className="filters" style={{ margin: '26px 0 0' }} role="group" aria-label="Filter orders by status">
          <Link className={'filter' + (filter === 'all' ? ' is-active' : '')} href="/admin" style={{ display: 'inline-block' }}>All</Link>
          {ORDER_STATUSES.map((item) => (
            <Link
              key={item.id}
              className={'filter' + (filter === item.id ? ' is-active' : '')}
              href={'/admin?status=' + item.id}
              style={{ display: 'inline-block' }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {orders.length === 0 ? (
          <div className="empty" style={{ padding: '60px 0' }}>
            <h2>No orders yet.</h2>
            <p>Orders placed on the site appear here with the number, the address and the total. Nothing has come in so far.</p>
            <Link className="link-underline" href="/shop">Open the range</Link>
          </div>
        ) : shown.length === 0 ? (
          <div className="empty" style={{ padding: '60px 0' }}>
            <h2>Nothing with that status.</h2>
            <p>{orders.length} orders are in the desk, none of them marked {filter}.</p>
            <Link className="link-underline" href="/admin">Show every order</Link>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Placed</th>
                <th scope="col">Customer</th>
                <th scope="col">Items</th>
                <th scope="col">Status</th>
                <th scope="col" className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((order) => (
                <tr key={order.number}>
                  <td><Link href={'/admin/orders/' + order.number}>{order.number}</Link></td>
                  <td>{shortDate(order.createdAt)}</td>
                  <td>{order.customer.name}<br /><span className="micro" style={{ opacity: .55 }}>{order.address.city}, {order.address.pin}</span></td>
                  <td>{order.items.reduce((sum, item) => sum + item.qty, 0)}</td>
                  <td><span className="status" data-status={order.status}>{order.status}</span></td>
                  <td className="num">{inr(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
