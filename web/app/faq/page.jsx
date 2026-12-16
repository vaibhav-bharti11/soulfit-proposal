import Link from 'next/link';
import { listFaq, getSeo } from '../../lib/repo';
import { mediaUrl } from '../../lib/media';

export async function generateMetadata() {
  const seo = await getSeo('faq');
  return seo
    ? { title: seo.title, description: seo.description, openGraph: { images: seo.ogImagePath ? [mediaUrl(seo.ogImagePath)] : [] } }
    : { title: 'Questions - Soulfit', description: 'Cooking, delivery, returns and everything else people ask about the Soulfit millet range.' };
}

const QUESTIONS = [
  { q: 'How much water does a millet need?', a: ['Foxtail and little take two cups of water to one cup of grain. Barnyard takes one and three-quarters. Kodo takes two and a half. Ragi is a flour, so it is measured by feel.', 'Soak for ten to twenty minutes before cooking, except barnyard, which does not need it.'] },
  { q: 'Do I have to soak millets overnight?', a: ['No. Ten to twenty minutes is enough, and it is for even cooking rather than softening. Overnight soaking makes the grain cook unevenly and lose its shape.'] },
  { q: 'Which one should I buy first?', a: ['Little millet. It cooks closest to rice and is the least unfamiliar. Foxtail is the one we cook most often, and barnyard is the quickest.'] },
  { q: 'Why is the ragi flour more expensive per kilo than the grains?', a: ['Milling costs money and loses weight, and stone grinding is slower than a roller mill. Priced per kilo, the flour is the most expensive thing on the shelf, which is the honest order.', 'We keep every pouch at 500 g so the shelf is easy to compare without arithmetic in the aisle.'] },
  { q: 'How long does delivery take?', a: ['Three to five working days depending on the PIN code. We pack on the day you order and dispatch within two working days.'] },
  { q: 'How do I pay?', a: ['On delivery, in cash or by UPI. Nothing is charged before the parcel reaches you, and there is no card step on this site.'] },
  { q: 'Is delivery free?', a: ['Free over Rs 799. Below that it is Rs 60, which is roughly what a parcel costs to send.'] },
  { q: 'What if a pouch arrives damaged?', a: ['Write to us within seven days with the order number and a photograph, and we replace the pouch or refund it. Nothing needs to be sent back.'] },
  { q: 'How should I store the grain?', a: ['Sealed in a cool, dry cupboard away from the stove. Decant into a glass jar once opened.', 'Ragi flour is the exception: keep it in the fridge once opened and use it within six weeks, because the oils in the bran turn.'] },
  { q: 'Is any of this organic?', a: ['We do not claim organic certification on any pouch, because we do not hold it. The grain is rain-fed, cleaned and unpolished, and that is what we can stand behind.'] },
  { q: 'Do you ship outside India?', a: ['Not yet. Every order on this site is within India.'] }
];

export default async function FaqPage() {
  const rows = await listFaq();
  const questions = rows.length
    ? rows.map((row) => ({ q: row.question, a: row.answer.split(/\n{2,}/).filter(Boolean) }))
    : QUESTIONS;
  return (
    <main id="main" className="page">
      <div className="prose">
        <div className="prose-head">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}><Link href="/">Soulfit</Link><span>-</span></p>
          <h1>Questions.</h1>
          <span className="micro">COOKING, DELIVERY, RETURNS</span>
        </div>
        <div className="prose-body">
          <div className="faq-list">
            {questions.map((item) => (
              <details className="faq-item" key={item.q}>
                <summary>{item.q}<i aria-hidden="true">+</i></summary>
                <div className="faq-answer">
                  {item.a.map((paragraph) => <p key={paragraph.slice(0, 20)}>{paragraph}</p>)}
                </div>
              </details>
            ))}
          </div>
          <p style={{ marginTop: 30 }}>
            Something not here? <Link href="/contact">Write to us</Link> and we will answer it, and
            probably add it to this page.
          </p>
        </div>
      </div>
    </main>
  );
}
