'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';


const KEY = 'soulfit.cart.v1';
const CODE_KEY = 'soulfit.offer.v1';
const CartContext = createContext(null);

export function CartProvider({ catalogue = [], delivery: deliveryConfig, children }) {
  const threshold = Number((deliveryConfig && deliveryConfig.threshold) || 799);
  const fee = Number((deliveryConfig && deliveryConfig.fee) || 60);
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [code, setCodeState] = useState('');
  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);

  const bySlug = useMemo(() => new Map(catalogue.map((item) => [item.slug, item])), [catalogue]);

  const read = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((line) => line && bySlug.has(line.slug) && Number(line.qty) > 0)
        .map((line) => ({ slug: line.slug, qty: Math.min(20, Math.max(1, parseInt(line.qty, 10) || 1)) }));
    } catch {
      return [];
    }
  }, [bySlug]);

  useEffect(() => {
    setItems(read());
    try {
      setCodeState(window.localStorage.getItem(CODE_KEY) || '');
    } catch {
      setCodeState('');
    }
    setReady(true);
    const sync = (event) => {
      if (!event || event.key === KEY) setItems(read());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [read]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const setCode = useCallback((next) => {
    const clean = String(next || '').toUpperCase().slice(0, 24);
    setCodeState(clean);
    try {
      window.localStorage.setItem(CODE_KEY, clean);
    } catch {
      /* a blocked storage write just means the code does not survive a reload */
    }
  }, []);

  // The price on screen comes from the server, from the same rules the order uses.
  const itemKey = items.map((line) => line.slug + ':' + line.qty).join(',');
  useEffect(() => {
    if (!ready || !items.length) {
      setQuote(null);
      return undefined;
    }
    let alive = true;
    setQuoting(true);
    fetch('/api/offers/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: items.map((line) => ({ slug: line.slug, qty: line.qty })), code })
    })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!alive) return;
        setQuote(ok ? data : { error: data.error || 'Could not price the cart.' });
      })
      .catch(() => {
        if (alive) setQuote({ error: 'Could not price the cart.' });
      })
      .finally(() => {
        if (alive) setQuoting(false);
      });
    return () => {
      alive = false;
    };
  }, [itemKey, code, ready]);

  const add = useCallback(
    (slug, qty = 1) => {
      const product = bySlug.get(slug);
      if (!product || product.stock < 1) return false;
      setItems((current) => {
        const existing = current.find((line) => line.slug === slug);
        const next = existing
          ? current.map((line) =>
              line.slug === slug ? { ...line, qty: Math.min(product.stock, 20, line.qty + qty) } : line
            )
          : [...current, { slug, qty: Math.min(product.stock, 20, qty) }];
        return next;
      });
      return true;
    },
    [bySlug]
  );

  const setQty = useCallback(
    (slug, qty) => {
      const product = bySlug.get(slug);
      const max = product ? Math.min(product.stock, 20) : 20;
      setItems((current) =>
        current.map((line) => (line.slug === slug ? { ...line, qty: Math.max(1, Math.min(max, qty)) } : line))
      );
    },
    [bySlug]
  );

  const remove = useCallback((slug) => {
    setItems((current) => current.filter((line) => line.slug !== slug));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const lines = items
      .map((line) => {
        const product = bySlug.get(line.slug);
        if (!product) return null;
        return { ...line, product, lineTotal: product.price * line.qty };
      })
      .filter(Boolean);
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    const localDelivery = subtotal <= 0 ? 0 : subtotal >= threshold ? 0 : fee;
    const discount = quote && typeof quote.discount === 'number' ? Math.min(quote.discount, subtotal) : 0;
    // Delivery is a pure function of the goods subtotal, so it is computed here at once;
    // only the discount waits on the server, and the order recomputes both.
    const delivery = localDelivery;
    return {
      ready,
      lines,
      items,
      count,
      subtotal,
      delivery,
      discount,
      applied: quote && quote.applied ? quote.applied : null,
      offerMessage: quote && quote.message ? quote.message : '',
      offerRejected: Boolean(quote && quote.rejected),
      offerError: quote && quote.error ? quote.error : '',
      quoting,
      code,
      setCode,
      total: subtotal - discount + delivery,
      threshold,
      add,
      setQty,
      remove,
      clear
    };
  }, [items, ready, add, setQty, remove, clear, bySlug, threshold, fee, quote, quoting, code, setCode]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
