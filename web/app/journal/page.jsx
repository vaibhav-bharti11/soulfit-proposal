import Link from 'next/link';
import { getSeo } from '../../lib/repo';
import { mediaUrl } from '../../lib/media';
import { listArticles, getPageBlocks } from '../../lib/repo';
import Editable from '../../components/Editable';
import Img from '../../components/Img';

export async function generateMetadata() {
  const seo = await getSeo('journal');
  return seo
    ? { title: seo.title, description: seo.description, openGraph: { images: seo.ogImagePath ? [mediaUrl(seo.ogImagePath)] : [] } }
    : { title: 'The journal - Soulfit', description: '' };
}

function when(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default async function JournalPage() {
  const [journal, content] = await Promise.all([listArticles(), getPageBlocks('journal')]);
  const b = content.blocks;
  return (
    <main id="main" className="page">
      <section className="page-head" aria-labelledby="journal-title">
        <div className="page-head-media">
          <Img page="journal" blockKey="head.image" crop="page.head" src={mediaUrl(b['head.image'] || 'site/story-hero.jpg')} alt="A warm kitchen counter with a bowl of cooked millet at dusk" />
          <div className="shade" />
        </div>
        <div className="page-head-inner">
          <div>
            <p className="crumb micro"><Link href="/">Soulfit</Link><span>-</span><span>The journal</span></p>
            <p className="eyebrow">THE JOURNAL</p>
            <h1 id="journal-title"><Editable page="journal" blockKey="journal.title" value={b['journal.title'] || 'Notes from the kitchen.'} /></h1>
          </div>
          <p className="page-head-note">
            <Editable
              page="journal"
              blockKey="journal.note"
              multiline
              value={b['journal.note'] || 'What we cook, what we get wrong, and what the shelf costs. Written as we go, not as a content plan.'}
            />
          </p>
        </div>
      </section>
      <div className="journal-grid" style={{ marginTop: '2.6vw' }}>
        {journal.map((article) => (
          <article className="journal-card" key={article.slug}>
            <Link className="journal-card-media" href={'/journal/' + article.slug}>
              <img src={mediaUrl(article.image)} alt={article.imageAlt} loading="lazy" />
            </Link>
            <div className="journal-card-body">
              <span className="micro">{when(article.date)} · {article.reading}</span>
              <h2><Link href={'/journal/' + article.slug}>{article.title}</Link></h2>
              <p>{article.dek}</p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
