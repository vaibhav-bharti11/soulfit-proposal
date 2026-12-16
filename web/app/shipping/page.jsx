import Link from 'next/link';

export const metadata = {
  title: 'Shipping and returns - Soulfit',
  description: 'Delivery timelines, charges, and how returns work for the Soulfit millet range.'
};

export default function ShippingPage() {
  return (
    <main id="main" className="page">
      <div className="prose">
        <div className="prose-head">
          <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}><Link href="/">Soulfit</Link><span>-</span></p>
          <h1>Shipping.</h1>
          <span className="micro">EVERYWHERE IN INDIA</span>
        </div>
        <div className="prose-body">
          <h2>What it costs</h2>
          <p>Delivery is free on orders over Rs 799. Below that it is a flat Rs 60, which is roughly what a parcel costs to send across the country. There is no charge for packing and no minimum order.</p>
          <h2>How long it takes</h2>
          <p>We pack on the day you order and dispatch within two working days. Parcels reach most PIN codes in three to five working days, and the north-eastern states and the islands can take a day or two longer.</p>
          <h2>How you pay</h2>
          <p>On delivery, in cash or by UPI. There is no card step on this site and nothing is charged before the parcel reaches you.</p>
          <h2>Before it ships</h2>
          <p>We call the number you gave us to confirm the address. If the PIN code and the city do not match, or the address needs a landmark, we sort it out on that call rather than sending the parcel back.</p>
          <h2>If something is wrong</h2>
          <p>Write to <a href="mailto:hello@soulfit.in">hello@soulfit.in</a> within seven days of delivery with the order number and a photograph. Damaged or wrong pouches are replaced or refunded, and nothing needs to be sent back. See <Link href="/returns">returns</Link> for the detail.</p>
          <p>Because millets are food, a pouch that has been opened cannot be returned unless it is damaged or wrong. That is the only exclusion.</p>
        </div>
      </div>
    </main>
  );
}
