import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import FaqEditor from '../../../components/FaqEditor';
import { currentAdmin } from '../../../lib/auth';
import { listFaq, listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Questions - Soulfit desk', robots: { index: false } };

export default async function AdminFaqPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const [items, orders, messages] = await Promise.all([listFaq(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Questions</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>{items.length} ON THE FAQ PAGE</p>
        </div>
        <AdminNav active="faq" orders={orders.length} messages={messages.length} />
        <FaqEditor items={items} />
      </div>
    </main>
  );
}
