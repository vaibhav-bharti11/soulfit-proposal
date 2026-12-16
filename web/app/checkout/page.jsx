'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../../components/CartProvider';
import { inr } from '../../lib/products';
import { INDIAN_STATES, validateCheckout } from '../../lib/validate';

const KEY = 'soulfit.checkout.v1';

const EMPTY = {
  name: '', phone: '', email: '', line1: '', line2: '', city: '', state: '', pin: '', notes: ''
};

export default function CheckoutPage() {
  const { ready, lines, subtotal, delivery, discount, applied, code, total, clear, count } = useCart();
  const router = useRouter();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const placedRef = useRef(false);
  const summaryRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (!ready) return;
    if (!count && !placedRef.current) router.replace('/cart');
  }, [ready, count, router]);

  useEffect(() => {
    if (Object.keys(errors).length > 0 && summaryRef.current) {
      summaryRef.current.focus();
      summaryRef.current.scrollIntoView({ block: 'center' });
    }
  }, [errors]);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') setValues({ ...EMPTY, ...parsed });
      }
    } catch {
      /* nothing saved */
    }
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(values));
    } catch {
      /* storage blocked */
    }
  }, [values]);

  const update = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const focusField = (field) => {
    const node = formRef.current && formRef.current.querySelector('[name="' + field + '"]');
    if (node) {
      node.focus();
      node.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);
    const result = validateCheckout(values);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: result.values,
          items: lines.map((line) => ({ slug: line.slug, qty: line.qty })),
          code
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.order) {
        setFormError(payload.error || 'The order could not be placed. Check your details and try again.');
        if (summaryRef.current) summaryRef.current.focus();
        setSubmitting(false);
        return;
      }
      placedRef.current = true;
      try {
        window.sessionStorage.removeItem(KEY);
      } catch {
        /* nothing saved */
      }
      clear();
      router.push('/order/' + payload.order.number);
    } catch (error) {
      setFormError('The order could not be placed. Check your connection and try again.');
      setSubmitting(false);
    }
  };

  if (!ready || !lines.length) {
    return (
      <main id="main" className="page">
        <div className="empty">
          <p className="eyebrow">CHECKOUT</p>
          <h2>{ready ? 'Your cart is empty.' : 'Loading your cart…'}</h2>
          {ready && (
            <>
              <p>There is nothing to check out yet. Pick a grain from the range and come back.</p>
              <div className="empty-actions">
                <Link className="cart-cta" href="/shop" style={{ display: 'inline-block', width: 'auto', padding: '16px 30px', marginTop: 0 }}>
                  Shop the range
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    );
  }

  const errorList = Object.entries(errors);

  return (
    <main id="main" className="page">
      <div className="page-plain">
        <p className="crumb micro" style={{ color: 'rgba(39,34,26,.6)' }}>
          <Link href="/">Soulfit</Link><span>-</span><Link href="/cart">Cart</Link><span>-</span><span>Checkout</span>
        </p>
        <h1 style={{ fontSize: 'clamp(34px,3.6vw,58px)', letterSpacing: '-.03em' }}>Checkout.</h1>
        <p style={{ marginTop: 14, maxWidth: '46ch', fontSize: 15, color: 'rgba(39,34,26,.7)' }}>
          {count} {count === 1 ? 'pouch' : 'pouches'}. We only need enough to get the parcel to you.
        </p>
      </div>
      <div className="checkout-layout" style={{ marginTop: '2.4vw' }}>
        <form className="checkout-form" ref={formRef} onSubmit={onSubmit} noValidate>
          {errorList.length > 0 && (
            <div className="error-summary" tabIndex={-1} ref={summaryRef} role="alert">
              <h3>{errorList.length === 1 ? 'One thing needs a fix' : errorList.length + ' things need a fix'}</h3>
              <ul>
                {errorList.map(([field, message]) => (
                  <li key={field}>
                    <a href={'#field-' + field} onClick={(event) => { event.preventDefault(); focusField(field); }}>
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {formError && (
            <div className="error-summary" role="alert" tabIndex={-1}>
              <h3>Order not placed</h3>
              <p style={{ fontSize: 13.5, lineHeight: 1.5 }}>{formError}</p>
            </div>
          )}
          <div className="form-section">
            <h2>Who it is for</h2>
            <p>We use the phone number to confirm the order before dispatch.</p>
            <div className="field-row">
              <div className={'field' + (errors.name ? ' has-error' : '')}>
                <label htmlFor="field-name">Full name</label>
                <input id="field-name" name="name" type="text" autoComplete="name" value={values.name} onChange={update('name')} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'err-name' : undefined} />
                {errors.name && <p className="field-error" id="err-name">{errors.name}</p>}
              </div>
              <div className={'field' + (errors.phone ? ' has-error' : '')}>
                <label htmlFor="field-phone">Phone number</label>
                <input id="field-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={values.phone} onChange={update('phone')} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'err-phone' : undefined} />
                {errors.phone && <p className="field-error" id="err-phone">{errors.phone}</p>}
              </div>
            </div>
            <div className={'field' + (errors.email ? ' has-error' : '')}>
              <label htmlFor="field-email">Email</label>
              <input id="field-email" name="email" type="email" autoComplete="email" value={values.email} onChange={update('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'err-email' : undefined} />
              {errors.email && <p className="field-error" id="err-email">{errors.email}</p>}
            </div>
          </div>
          <div className="form-section">
            <h2>Where it goes</h2>
            <p>Anywhere in India. If the PIN code and city do not match, we will call before dispatching.</p>
            <div className={'field' + (errors.line1 ? ' has-error' : '')}>
              <label htmlFor="field-line1">Address</label>
              <input id="field-line1" name="line1" type="text" autoComplete="address-line1" placeholder="House or flat number, street" value={values.line1} onChange={update('line1')} aria-invalid={Boolean(errors.line1)} aria-describedby={errors.line1 ? 'err-line1' : undefined} />
              {errors.line1 && <p className="field-error" id="err-line1">{errors.line1}</p>}
            </div>
            <div className={'field' + (errors.line2 ? ' has-error' : '')}>
              <label htmlFor="field-line2">Address line 2 <span style={{ textTransform: 'none', letterSpacing: 0, opacity: 0.6 }}>(optional)</span></label>
              <input id="field-line2" name="line2" type="text" autoComplete="address-line2" placeholder="Landmark, area" value={values.line2} onChange={update('line2')} />
            </div>
            <div className="field-row">
              <div className={'field' + (errors.city ? ' has-error' : '')}>
                <label htmlFor="field-city">City</label>
                <input id="field-city" name="city" type="text" autoComplete="address-level2" value={values.city} onChange={update('city')} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? 'err-city' : undefined} />
                {errors.city && <p className="field-error" id="err-city">{errors.city}</p>}
              </div>
              <div className={'field' + (errors.pin ? ' has-error' : '')}>
                <label htmlFor="field-pin">PIN code</label>
                <input id="field-pin" name="pin" type="text" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={values.pin} onChange={update('pin')} aria-invalid={Boolean(errors.pin)} aria-describedby={errors.pin ? 'err-pin' : undefined} />
                {errors.pin && <p className="field-error" id="err-pin">{errors.pin}</p>}
              </div>
            </div>
            <div className={'field' + (errors.state ? ' has-error' : '')}>
              <label htmlFor="field-state">State</label>
              <select id="field-state" name="state" value={values.state} onChange={update('state')} aria-invalid={Boolean(errors.state)} aria-describedby={errors.state ? 'err-state' : undefined}>
                <option value="">Select a state</option>
                {INDIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
              {errors.state && <p className="field-error" id="err-state">{errors.state}</p>}
            </div>
          </div>
          <div className="form-section">
            <h2>Anything we should know</h2>
            <div className={'field' + (errors.notes ? ' has-error' : '')}>
              <label htmlFor="field-notes">Delivery notes <span style={{ textTransform: 'none', letterSpacing: 0, opacity: 0.6 }}>(optional)</span></label>
              <textarea id="field-notes" name="notes" value={values.notes} onChange={update('notes')} aria-invalid={Boolean(errors.notes)} />
              {errors.notes && <p className="field-error" id="err-notes">{errors.notes}</p>}
            </div>
          </div>
          <div className="submit-row">
            <button type="submit" className="submit-button" disabled={submitting}>
              {submitting ? 'Placing the order…' : 'Place order · ' + inr(total)}
            </button>
            <p className="submit-note">No card needed now. You pay in cash or by UPI when the parcel arrives.</p>
          </div>
        </form>
        <aside className="cart-summary glass ink" aria-label="Order summary" style={{ marginTop: '2.6vw' }}>
          <h2>Your order</h2>
          <ul className="confirm-items" style={{ marginBottom: 8 }}>
            {lines.map((line) => (
              <li key={line.slug}>
                <span>{line.qty} × {line.product.name}<br /><span className="micro" style={{ opacity: .55 }}>{line.product.weight}</span></span>
                <span>{inr(line.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          {discount > 0 && (
            <div className="sum-row sum-offer"><span>{applied ? applied.name : 'Offer'}</span><span>-{inr(discount)}</span></div>
          )}
          <div className="sum-row"><span>Delivery</span><span>{delivery === 0 ? 'Free' : inr(delivery)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{inr(total)}</span></div>
          <p className="pay-note" style={{ background: 'transparent', borderColor: 'rgba(39,34,26,.2)' }}>
            <b>Pay on delivery.</b> We confirm every order on the phone before it is dispatched, and
            nothing is charged before the parcel reaches you.
          </p>
          <Link className="cart-continue" href="/cart">Back to cart</Link>
        </aside>
      </div>
    </main>
  );
}
