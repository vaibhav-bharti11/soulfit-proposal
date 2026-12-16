import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticle } from '../../../lib/repo';
import { mediaUrl } from '../../../lib/media';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Not found - Soulfit' };
  return { title: article.title + ' - Soulfit', description: article.dek };
}

function when(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <main id="main" className="page">
      <article className="article">
        <div className="article-head">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}>
            <Link href="/">Soulfit</Link><span>-</span><Link href="/journal">The journal</Link>
          </p>
          <span className="micro">{when(article.date)} · {article.reading}</span>
          <h1>{article.title}</h1>
          <p>{article.dek}</p>
        </div>
        <div className="article-figure">
          <img src={mediaUrl(article.image)} alt={article.imageAlt} />
        </div>
        <div className="article-body">
          {article.body.map((block, index) =>
            block.type === 'h2' ? (
              <h2 key={index}>{block.text}</h2>
            ) : (
              <p key={index}>{block.text}</p>
            )
          )}
        </div>
        <div className="article-foot">
          <Link className="link-underline" href="/journal">All notes</Link>
          <Link className="link-underline" href="/shop">The range</Link>
        </div>
      </article>
    </main>
  );
}
