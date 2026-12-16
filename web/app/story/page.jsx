import Link from 'next/link';
import { getSeo } from '../../lib/repo';
import { mediaUrl } from '../../lib/media';
import { getPageBlocks } from '../../lib/repo';
import Editable from '../../components/Editable';
import Img from '../../components/Img';

export async function generateMetadata() {
  const seo = await getSeo('story');
  return seo
    ? { title: seo.title, description: seo.description, openGraph: { images: seo.ogImagePath ? [mediaUrl(seo.ogImagePath)] : [] } }
    : { title: 'What Soulfit is - Soulfit', description: '' };
}

export default async function StoryPage() {
  const content = await getPageBlocks('story');
  const b = content.blocks;
  return (
    <main id="main" className="page">
      <section className="page-head" aria-labelledby="story-title">
        <div className="page-head-media">
          <Img page="story" blockKey="head.image" crop="page.head" src={mediaUrl(b['head.image'] || 'site/story-hero.jpg')} alt="A warm kitchen counter with a bowl of cooked millet at dusk" />
          <div className="shade" />
        </div>
        <div className="page-head-inner">
          <div>
            <p className="crumb micro"><Link href="/">Soulfit</Link><span>-</span><span>What Soulfit is</span></p>
            <p className="eyebrow">WHAT SOULFIT IS</p>
            <h1 id="story-title"><Editable page="story" blockKey="story.title" value={b['story.title'] || 'Millets, and the people who cook them.'} /></h1>
          </div>
          <p className="page-head-note"><Editable page="story" blockKey="story.note" multiline value={b['story.note'] || 'Two halves: a range of millets, and a forum for the people cooking them.'} /></p>
        </div>
      </section>
      <div className="prose">
        <div className="prose-head">
          <h2 style={{ fontSize: 'clamp(24px,2.2vw,34px)' }}>A shop, and the room around it.</h2>
          <span className="micro">DEHRADUN, UTTARAKHAND</span>
        </div>
        <div className="prose-body">
          <p>Soulfit started with a simple observation: millets are good food, and most people do not cook them because nobody told them how. The grain is on every shelf and in almost no kitchen. The gap is not supply, it is instruction.</p>
          <p>So the shop is small on purpose. Five things: four whole millets and one stone-ground flour. Each one has a page that says where it comes from, how much water it takes, how long it cooks and how to keep it. If a page cannot answer a question you would ask in a kitchen, it is not finished.</p>
          <h2>The forum</h2>
          <p>The other half of Soulfit is the forum: notes, questions and everyday cooking, written alongside the shop rather than after it. What we cook on a Tuesday. What went wrong the first time. Why the flour costs more per kilo than the grain.</p>
          <p>The journal is where that writing lives for now. It is not a content plan and it is not written to rank. It is the same conversation we would have if you rang us to ask how much water foxtail takes.</p>
          <h2>How we buy</h2>
          <p>We buy in small lots, directly where we can, and we pack close to harvest. The grain is cleaned and left unpolished, because the bran is the part that makes a millet worth cooking. Nothing is blended, nothing is fortified, and nothing is called a superfood on this site.</p>
          <p>When a lot sells through, the page says so and the next lot arrives with the next harvest. We would rather show you an empty shelf than take an order we cannot fill.</p>
          <h2>What we are not</h2>
          <p>Soulfit is not a diet programme and it is not a cure. Millets are food. They are good food, and they are worth cooking, and that is the whole claim.</p>
          <p><Link href="/shop">The range</Link> is where to start, and <Link href="/journal/starting-with-millets">starting with millets</Link> is the first thing to read.</p>
        </div>
      </div>
    </main>
  );
}
