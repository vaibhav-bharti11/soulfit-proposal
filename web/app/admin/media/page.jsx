import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import MediaLibrary from '../../../components/MediaLibrary';
import { currentAdmin } from '../../../lib/auth';
import { listMedia, listOrders, listMessages, mediaUsage } from '../../../lib/repo';
import { mediaUrl } from '../../../lib/media';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Media - Soulfit desk', robots: { index: false } };

export default async function MediaPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');

  const [items, orders, messages] = await Promise.all([listMedia(), listOrders(), listMessages()]);
  const withUsage = await Promise.all(
    items.map(async (item) => ({ ...item, url: mediaUrl(item.path), usedIn: await mediaUsage(item.path) }))
  );

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Media</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>SUPABASE STORAGE · PUBLIC READ</p>
        </div>
        <AdminNav active="media" orders={orders.length} messages={messages.length} />
        <MediaLibrary items={withUsage} />
      </div>
    </main>
  );
}
