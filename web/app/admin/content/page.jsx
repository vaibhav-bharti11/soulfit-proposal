import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import BlockEditor from '../../../components/BlockEditor';
import { currentAdmin } from '../../../lib/auth';
import { listPages, listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pages - Soulfit desk', robots: { index: false } };

const PATHS = { home: '/', shop: '/shop', story: '/story', journal: '/journal', contact: '/contact' };

export default async function AdminContentPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');

  const [pages, orders, messages] = await Promise.all([listPages(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Pages</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>SIGNED IN AS {admin.email.toUpperCase()}</p>
        </div>
        <AdminNav active="content" orders={orders.length} messages={messages.length} />

        <p style={{ marginTop: 24, maxWidth: '62ch', fontSize: 15, lineHeight: 1.55, opacity: .75 }}>
          Every line below is live text on a page. You can also edit in place: open the site while
          signed in, click the text, and it saves when you click away.
        </p>

        {pages.map((page) => (
          <section key={page.pageKey} style={{ marginTop: 40 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--line)', paddingTop: 16 }}>
              <h2 style={{ fontSize: 22 }}>{page.label}</h2>
              {PATHS[page.pageKey] ? <Link className="micro link-underline" href={PATHS[page.pageKey]}>Open the page</Link> : null}
            </div>
            <BlockEditor page={page.pageKey} blocks={page.blocks} />
          </section>
        ))}
      </div>
    </main>
  );
}
