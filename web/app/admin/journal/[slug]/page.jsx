import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import AdminNav from '../../../../components/AdminNav';
import ArticleEditor from '../../../../components/ArticleEditor';
import { currentAdmin } from '../../../../lib/auth';
import { getArticle, listOrders, listMessages } from '../../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: 'Edit ' + slug + ' - Soulfit desk', robots: { index: false } };
}

export default async function AdminArticlePage({ params }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');

  const { slug } = await params;
  const [article, orders, messages] = await Promise.all([getArticle(slug), listOrders(), listMessages()]);
  if (!article) notFound();

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>
              <Link href="/admin/journal">JOURNAL</Link> · {article.slug}
            </p>
            <h1>{article.title}</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>
            <Link href={'/journal/' + article.slug}>VIEW ON SITE</Link>
          </p>
        </div>
        <AdminNav active="journal" orders={orders.length} messages={messages.length} />
        <ArticleEditor article={article} />
      </div>
    </main>
  );
}
