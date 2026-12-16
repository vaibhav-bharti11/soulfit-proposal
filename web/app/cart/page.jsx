'use client';

import Link from 'next/link';
import { useCart } from '../../components/CartProvider';
import Quantity from '../../components/Quantity';
import { inr } from '../../lib/products';
import { mediaUrl } from '../../lib/media';

export default function CartPage() {
  const {
    ready, lines, count, subtotal, delivery, discount, applied, offerMessage, offerRejected, offerError,
    quoting, code, setCode, total, setQty, remove, threshold
  } = useCart();

  if (!ready) {
    return (
      <main id="main" className="page">
        <div className="empty"><h2>Cart</h2><p>Loading your cart…</p></div>
      </main>
    );
  }

  if (!lines.length) {
    return (
      <main id="main" className="page">
        <div className="empty">
          <p className="eyebrow">YOUR CART</p>
          <h2>Nothing in the cart yet.</h2>
          <p>Five grains are on the shelf: four whole millets and a stone-ground ragi flour.</p>
          <div className="empty-actions">
            <Link className="cart-cta" href="/shop" style={{ display: 'inline-block', width: 'auto', padding: '16px 30px', marginTop: 0 }}>
              Shop the range
            </Link>
            <Link className="link-underline" href="/journal/starting-with-millets">Where to start</Link>
          </div>
        </div>
      </main>
    );
  }

  const short = threshold - subtotal;

  return (
    <main id="main" className="page">
      <div className="page-plain">
        <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}>
          <Link href="/">Soulfit</Link><span>-</span><Link href="/shop">The range</Link><span>-</span><span>Cart</span>
        </p>
        <h1 style={{ fontSize: 'clamp(34px,3.6vw,58px)', letterSpacing: '-.03em' }}>Your cart.</h1>
      </div>

      <div className="cart-layout" style={{ marginTop: '2.4vw' }}>
        <div className="cart-lines">
          <div className="cart-head micro">
            <span>{count} {count === 1 ? 'item' : 'items'}</span>
            <Link href="/shop" style={{ borderBottom: '1px solid currentColor' }}>Add another grain</Link>
          </div>
          {lines.map((line) => (
            <article className="cart-line" key={line.slug}>
              <Link className="cart-line-media" href={`/shop/${line.slug}`}>
                <img src={mediaUrl(line.product.image)} alt={line.product.name} />
              </Link>
              <div>
                <h3><Link href={`/shop/${line.slug}`}>{line.product.name}</Link></h3>
                <span className="micro">{line.product.weight} · {line.product.local}</span>
                <div className="cart-line-controls">
                  <Quantity
                    value={line.qty}
                    max={Math.max(1, Math.min(20, line.product.stock))}
                    onChange={(next) => setQty(line.slug, next)}
                    label={`Quantity of ${line.product.name}`}
                  />
                  <button type="button" className="cart-remove" onClick={() => remove(line.slug)}>
                    Remove
                  </button>
                </div>
              </div>
              <div className="cart-line-price">
                {inr(line.lineTotal)}
                <span className="cart-line-unit micro">{inr(line.product.price)} each</span>
              </div>
            </article>
          ))}
        </div>

        <aside className="cart-summary glass ink" aria-label="Order summary">
          <h2>Summary</h2>
          <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          {discount > 0 && (
            <div className="sum-row sum-offer"><span>{applied ? applied.name : 'Offer'}</span><span>-{inr(discount)}</span></div>
          )}
          <div className="sum-row"><span>Delivery</span><span>{delivery === 0 ? 'Free' : inr(delivery)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(total)}</span></div>
          <form
            className="offer-form"
            onSubmit={(event) => {
              event.preventDefault();
              const field = event.currentTarget.elements.code;
              setCode(field.value);
            }}
          >
            <label className="micro" htmlFor="offer-code">Offer code</label>
            <div className="offer-code-row">
              <input id="offer-code" name="code" defaultValue={code} placeholder="Enter a code" autoComplete="off" />
              <button type="submit" disabled={quoting}>{quoting ? 'Checking' : 'Apply'}</button>
              {code ? (
                <button type="button" className="offer-clear" onClick={() => setCode('')}>Remove</button>
              ) : null}
            </div>
            {offerError ? <p className="offer-note is-bad">{offerError}</p> : null}
            {offerMessage ? <p className={'offer-note' + (offerRejected ? ' is-bad' : ' is-good')}>{offerMessage}</p> : null}
            {!offerMessage && applied && !applied.code ? (
              <p className="offer-note is-good">{applied.name} applied automatically.</p>
            ) : null}
          </form>
          {short > 0 && (
            <p className="free-meter">Add <b>{inr(short)}</b> for free delivery.</p>
          )}
          <Link className="cart-cta" href="/checkout">Continue to checkout</Link>
          <p className="sum-note">Pay on delivery. We confirm every order on the phone before it is dispatched.</p>
          <Link className="cart-continue" href="/shop">Keep shopping</Link>
        </aside>
      </div>
    </main>
  );
}
