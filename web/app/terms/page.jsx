import Link from 'next/link';

export const metadata = {
  title: 'Terms - Soulfit',
  description: 'The terms that apply to orders placed on the Soulfit site.'
};

export default function TermsPage() {
  return (
    <main id="main" className="page">
      <div className="prose">
        <div className="prose-head">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}><Link href="/">Soulfit</Link><span>-</span></p>
          <h1>Terms.</h1>
          <span className="micro">LAST UPDATED 1 DECEMBER 2026</span>
        </div>
        <div className="prose-body">
          <h2>Orders</h2>
          <p>An order placed on this site is an offer to buy. It becomes a confirmed order when we call to confirm the address. If we cannot reach you within three working days, or the lot has sold through, we cancel the order and tell you why.</p>
          <h2>Prices</h2>
          <p>Prices are in Indian rupees and include tax. Delivery is free over Rs 799 and Rs 60 below that. We do not change the price of an order after it is placed.</p>
          <h2>Payment</h2>
          <p>Every order is paid on delivery, in cash or by UPI. No card details are taken on this site and nothing is charged before the parcel reaches you.</p>
          <h2>Availability</h2>
          <p>Millets are bought in small lots. When a lot sells through, the page says so and the product cannot be added to a cart until the next harvest. We do not take backorders.</p>
          <h2>Delivery and returns</h2>
          <p>Timelines and charges are on the <Link href="/shipping">shipping page</Link>, and replacements and refunds are on the <Link href="/returns">returns page</Link>. Those pages form part of these terms.</p>
          <h2>Food and claims</h2>
          <p>Millets are food, not medicine. Nothing on this site is a medical claim, and if you are managing a condition with your diet, talk to your doctor before changing what you eat.</p>
          <h2>Contact</h2>
          <p>Soulfit, Rajpur Road, Dehradun, Uttarakhand 248001. Write to <a href="mailto:hello@soulfit.in">hello@soulfit.in</a>.</p>
        </div>
      </div>
    </main>
  );
}
