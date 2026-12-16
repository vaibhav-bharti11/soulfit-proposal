import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import { currentAdmin } from '../../../lib/auth';
import { listArticles, listOrders, listMessages } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Journal - Soulfit desk', robots: { index: false } };

export default async function AdminJournalPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');

  const [articles, orders, messages] = await Promise.all([listArticles(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Journal</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>{articles.length} PUBLISHED</p>
        </div>
        <AdminNav active="journal" orders={orders.length} messages={messages.length} />

        <div className="admin-list">
          {articles.map((article) => (
            <div className="admin-list-row" key={article.slug}>
              <div>
                <h3><Link href={'/admin/journal/' + article.slug}>{article.title}</Link></h3>
                <p className="micro">{article.dek}</p>
              </div>
              <p className="micro">{article.date}</p>
              <p className="micro">{article.reading}</p>
              <Link className="link-underline micro" href={'/admin/journal/' + article.slug}>Edit</Link>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
