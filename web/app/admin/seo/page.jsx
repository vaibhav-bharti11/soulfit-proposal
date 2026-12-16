import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import SeoEditor from '../../../components/SeoEditor';
import { currentAdmin } from '../../../lib/auth';
import { listSeo, listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Search - Soulfit desk', robots: { index: false } };

export default async function AdminSeoPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const [rows, orders, messages] = await Promise.all([listSeo(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Search</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>TITLE, DESCRIPTION AND OG IMAGE PER PAGE</p>
        </div>
        <AdminNav active="seo" orders={orders.length} messages={messages.length} />
        <SeoEditor rows={rows} />
      </div>
    </main>
  );
}
