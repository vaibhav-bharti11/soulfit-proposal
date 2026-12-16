import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import NavEditor from '../../../components/NavEditor';
import { currentAdmin } from '../../../lib/auth';
import { listNavGrouped, listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Navigation - Soulfit desk', robots: { index: false } };

export default async function NavigationPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const [nav, orders, messages] = await Promise.all([listNavGrouped(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Navigation</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>HEADER MENU AND FOOTER COLUMNS</p>
        </div>
        <AdminNav active="navigation" orders={orders.length} messages={messages.length} />
        <NavEditor nav={nav} />
      </div>
    </main>
  );
}
