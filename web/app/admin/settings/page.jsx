import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import SettingsForm from '../../../components/SettingsForm';
import { currentAdmin } from '../../../lib/auth';
import { listSettings, listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Settings - Soulfit desk', robots: { index: false } };

export default async function AdminSettingsPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const [settings, orders, messages] = await Promise.all([listSettings(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Settings</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>THE SITE READS THESE LIVE</p>
        </div>
        <AdminNav active="settings" orders={orders.length} messages={messages.length} />
        <SettingsForm settings={settings} />
      </div>
    </main>
  );
}
