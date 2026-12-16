import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentAdmin } from '../../../lib/auth';
import AdminNav from '../../../components/AdminNav';
import { listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Messages - Soulfit desk', robots: { index: false } };

function longDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

export default async function MessagesPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const [orders, messages] = await Promise.all([listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Messages</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>{messages.length} IN TOTAL</p>
        </div>
        <AdminNav active="messages" orders={orders.length} messages={messages.length} />

        {messages.length === 0 ? (
          <div className="empty" style={{ padding: '60px 0' }}>
            <h2>No messages yet.</h2>
            <p>Anything sent from the contact page lands here with a reply address.</p>
            <Link className="link-underline" href="/contact">Open the contact page</Link>
          </div>
        ) : (
          <div style={{ marginTop: 26, borderTop: '1px solid var(--line)' }}>
            {messages.map((message) => (
              <article className="msg-item" key={message.id}>
                <header>
                  <div>
                    <h3>{message.subject}</h3>
                    <p className="micro" style={{ marginTop: 8 }}>
                      {message.name} · {message.email} · {message.id}
                    </p>
                  </div>
                  <p className="micro">{longDate(message.createdAt)}</p>
                </header>
                <p>{message.message}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
