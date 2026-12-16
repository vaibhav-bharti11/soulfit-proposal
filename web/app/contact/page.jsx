import Link from 'next/link';
import { getSeo } from '../../lib/repo';
import { mediaUrl } from '../../lib/media';
import ContactForm from '../../components/ContactForm';
import { getPageBlocks } from '../../lib/repo';
import Editable from '../../components/Editable';
import Img from '../../components/Img';

export async function generateMetadata() {
  const seo = await getSeo('contact');
  return seo
    ? { title: seo.title, description: seo.description, openGraph: { images: seo.ogImagePath ? [mediaUrl(seo.ogImagePath)] : [] } }
    : { title: 'Contact - Soulfit', description: '' };
}

export default async function ContactPage() {
  const content = await getPageBlocks('contact');
  const b = content.blocks;
  return (
    <main id="main" className="page">
      <section className="page-head" aria-labelledby="contact-title">
        <div className="page-head-media">
          <Img page="contact" blockKey="head.image" crop="page.head" src={mediaUrl(b['head.image'] || 'site/contact-hero.jpg')} alt="Millet being poured into a stoneware bowl in natural light" />
          <div className="shade" />
        </div>
        <div className="page-head-inner">
          <div>
            <p className="crumb micro"><Link href="/">Soulfit</Link><span>-</span><span>Contact</span></p>
            <p className="eyebrow">CONTACT</p>
            <h1 id="contact-title"><Editable page="contact" blockKey="contact.title" value={b['contact.title'] || 'Write to us.'} /></h1>
          </div>
          <p className="page-head-note">
            <Editable
              page="contact"
              blockKey="contact.note"
              multiline
              value={b['contact.note'] || 'Order questions, cooking questions, or something wrong with a pouch. It all reaches the same desk.'}
            />
          </p>
        </div>
      </section>
      <div className="prose" style={{ paddingTop: '4vw' }}>
        <div className="prose-head">
          <h2 style={{ fontSize: 'clamp(22px,2vw,30px)' }}>The desk</h2>
          <span className="micro">HELLO@SOULFIT.IN</span>
          <p style={{ marginTop: 18, fontSize: 14, lineHeight: 1.6, color: 'rgba(39,34,26,.72)' }}>
            Rajpur Road<br />Dehradun, Uttarakhand 248001<br />Monday to Saturday, 10am to 6pm IST
          </p>
          <p style={{ marginTop: 18, fontSize: 14, lineHeight: 1.6, color: 'rgba(39,34,26,.72)' }}>
            For an order, keep the order number to hand. It looks like SF-261216-0001.
          </p>
        </div>
        <div className="prose-body">
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
