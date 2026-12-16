import SiteMotion from '../components/SiteMotion';
import { getPageBlocks, getSeo } from '../lib/repo';
import Editable from '../components/Editable';
import Img from '../components/Img';
import { mediaUrl } from '../lib/media';


export async function generateMetadata() {
  const seo = await getSeo('home');
  return seo
    ? { title: seo.title, description: seo.description, openGraph: { images: seo.ogImagePath ? [mediaUrl(seo.ogImagePath)] : [] } }
    : { title: 'Soulfit' };
}

export default async function Home() {
  const [content, site] = await Promise.all([getPageBlocks('home'), getPageBlocks('site')]);
  const b = content.blocks;
  return (
    <>
      <div className="intro" aria-hidden="true">
        <div className="intro-top" />
        <div className="intro-bottom" />
        <div className="intro-center">
          <span className="logo intro-logo"><Img page="site" blockKey="header.logo" crop="site.logo" src={mediaUrl((site.blocks && site.blocks['header.logo']) || 'site/soulfit-logo.png')} alt="" /></span>
          <div className="intro-track"><i /></div>
          <span className="micro intro-caption">SOULFIT <span id="load-count">0%</span></span>
        </div>
      </div>


      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-media">
            <Img className="hero-image" page="home" blockKey="hero.background" crop="home.hero" src={mediaUrl(b['hero.background'] || 'site/hero.webp')} alt="Golden and red millets in glass jars on a sunlit kitchen counter" fetchPriority="high" />
            <div className="shade" />
          </div>
          <div className="hero-content">
            <div className="hero-head">
              <h1 id="hero-title"><span><Editable page="home" blockKey="hero.line1" value={b['hero.line1'] || 'Goodness,'} /></span><span><Editable page="home" blockKey="hero.line2" value={b['hero.line2'] || 'in every grain.'} /></span></h1>
              <div className="hero-cta">
                <a className="arrow-button glass-btn light" href="/shop"><span>SHOP THE MILLETS</span><b>→</b></a>
                <a className="hero-link micro" href="/story">WHAT SOULFIT IS <span>↗</span></a>
              </div>
            </div>
            <div className="hero-bottom">
              <p><Editable page="home" blockKey="hero.lead" multiline value={b['hero.lead'] || 'Soulfit brings the goodness of millets into everyday cooking, plainly described.'} /></p>
              <a className="story-card glass" href="/journal">
                <Img page="home" blockKey="hero.storyCard" crop="home.photo" src={mediaUrl(b['hero.storyCard'] || 'site/lifestyle.webp')} alt="" />
                <span className="micro">THE SOULFIT STORY<br />AND THE FORUM</span><b aria-hidden="true">↗</b>
              </a>
            </div>
            <div className="hero-foot micro">
              <a href="#statement">SCROLL TO EXPLORE <span>↓</span></a>
              <span>● &nbsp; SOULFIT</span>
            </div>
          </div>
        </section>

        <section id="statement" className="statement" aria-label="Why millets">
          <div className="statement-image">
            <Img page="home" blockKey="statement.background" crop="home.hero" src={mediaUrl(b['statement.background'] || 'site/lifestyle.webp')} alt="Millet being poured into a stoneware bowl in natural light" />
            <div className="shade" />
          </div>
          <div className="statement-copy first"><h2>Good food deserves<br />to reach more <em>✦</em> people.</h2></div>
          <div className="statement-copy second"><h2>Millets belong<br />in an everyday <em>✦</em> kitchen.</h2></div>
        </section>

        <section id="range" className="range" aria-labelledby="range-title">
          <div className="range-media">
            <Img page="home" blockKey="range.background" crop="home.hero" src={mediaUrl(b['range.background'] || 'site/gen-range.webp')} alt="Five small bowls of different millets on raw linen in warm side light" loading="lazy" />
            <div className="shade" />
          </div>
          <div className="range-inner">
            <div className="range-panel glass">
              <p className="eyebrow">THE RANGE</p>
              <h2 id="range-title"><span style={{ display: 'block' }}><Editable page="home" blockKey="range.line1" value={b['range.line1'] || 'Millets for the'} /></span><span style={{ display: 'block' }}><Editable page="home" blockKey="range.line2" value={b['range.line2'] || 'everyday kitchen.'} /></span></h2>
              <p><Editable page="home" blockKey="range.body" multiline value={b['range.body'] || 'A considered range of millets, with clear product details and a simple path from curiosity to checkout.'} /></p>
              <a className="arrow-button glass-btn light" href="/story"><span>SHOP THE RANGE</span><b>→</b></a>
            </div>
            <div className="range-meta micro"><span>01 / 04 &nbsp;—&nbsp; THE RANGE</span><span>SOULFIT</span></div>
          </div>
        </section>

        <section className="benefits section" id="soulfit" aria-label="What Soulfit is">
          <div className="sticky-heading">
            <p className="eyebrow">WHAT SOULFIT IS</p>
            <h2>Millets, and<br />the people who<br />cook them.</h2>
            <a className="arrow-button" href="/journal"><span>THE FORUM</span><b>→</b></a>
            <span className="benefit-counter micro"><span id="benefit-current">01</span> / 04</span>
          </div>
          <div className="benefit-list">
            <article className="benefit">
              <div className="photo"><Img page="home" blockKey="benefit.1" crop="home.photo" src={mediaUrl(b['benefit.1'] || 'site/gen-card-1.webp')} alt="Glass jars of millet on a wooden shelf in morning light" loading="lazy" /></div>
              <div className="benefit-info"><h3>Millets first</h3><div><span>01</span><p>Small grains, cooked simply and eaten often. Millets are where the Soulfit range begins.</p></div></div>
            </article>
            <article className="benefit">
              <div className="photo"><Img page="home" blockKey="benefit.2" crop="home.photo" src={mediaUrl(b['benefit.2'] || 'site/gen-card-2.webp')} alt="Cooked millet in a stoneware bowl with a wooden spoon" loading="lazy" /></div>
              <div className="benefit-info"><h3>Made for ordinary weeks</h3><div><span>02</span><p>Straightforward food for the middle of the week, not only for occasions.</p></div></div>
            </article>
            <article className="benefit">
              <div className="photo position-right"><Img page="home" blockKey="benefit.3" crop="home.photo" src={mediaUrl(b['benefit.3'] || 'site/gen-card-3.webp')} alt="Millet flour in a shallow bowl beside millet stems on dark wood" loading="lazy" /></div>
              <div className="benefit-info"><h3>A forum, not only a shop</h3><div><span>03</span><p>Soulfit is a health and wellness forum. The store is one part of it.</p></div></div>
            </article>
            <article className="benefit">
              <div className="photo close"><Img page="home" blockKey="benefit.4" crop="home.photo" src={mediaUrl(b['benefit.4'] || 'site/gen-card-4.webp')} alt="Millet grains scattered on a dark stone surface" loading="lazy" /></div>
              <div className="benefit-info"><h3>Room to grow</h3><div><span>04</span><p>New grains, new preparations and new writing, added as the range grows.</p></div></div>
            </article>
          </div>
        </section>

        <section id="forum" className="vision" aria-labelledby="forum-title">
          <div className="section vision-title">
            <p className="eyebrow">THE TWO HALVES OF SOULFIT</p>
            <h2 id="forum-title"><span style={{ display: 'block' }}><Editable page="home" blockKey="forum.line1" value={b['forum.line1'] || 'The goodness of millets.'} /></span><span style={{ display: 'block' }}><Editable page="home" blockKey="forum.line2" value={b['forum.line2'] || 'A home for the people'} /></span><span style={{ display: 'block' }}><Editable page="home" blockKey="forum.line3" value={b['forum.line3'] || 'who cook them.'} /></span></h2>
          </div>
          <div className="vision-scene">
            <Img page="home" blockKey="forum.background" crop="home.wide" src={mediaUrl(b['forum.background'] || 'site/gen-vision.webp')} alt="A warm kitchen counter with millet jars and a cooked bowl in window light" loading="lazy" />
            <div className="vision-notes">
              <article className="glass">
                <span className="micro">01 — THE RANGE</span>
                <h3>Rooted in nature.</h3>
                <p>Millets, described plainly: what each grain is, how it cooks, and what it is for.</p>
              </article>
              <article className="glass">
                <span className="micro">02 — THE FORUM</span>
                <h3>Made for real life.</h3>
                <p>Cooking notes, everyday ideas and the questions people actually ask, kept alongside the shop.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="closing" id="closing" aria-labelledby="closing-title">
          <div className="closing-bg">
            <Img page="home" blockKey="closing.background" crop="home.wide" src={mediaUrl(b['closing.background'] || 'site/gen-closing.webp')} alt="A warm kitchen counter with a bowl of cooked millet at dusk" loading="lazy" />
            <div className="shade" />
          </div>
          <div className="closing-titles">
            <h2 className="closing-left">A healthier future.</h2>
            <h2 className="closing-right">A better everyday.</h2>
          </div>
          <div className="closing-card">
            <span className="tag micro">SOULFIT</span>
            <h3 id="closing-title">Bring goodness<br />home.</h3>
            <div className="orbit" aria-hidden="true"><i /></div>
            <ul className="micro">
              <li>MILLETS, PLAINLY DESCRIBED</li>
              <li>EVERYDAY COOKING</li>
              <li>ONE THOUGHTFUL HOME</li>
            </ul>
            <a href="/shop" className="solid-button micro">SHOP THE RANGE <span>→</span></a>
          </div>
        </section>
      </main>


      <SiteMotion />
    </>
  );
}
