import { NextResponse } from 'next/server';
import { priceItems } from '../../../../lib/repo';
import { quoteOffer } from '../../../../lib/offers';

export const dynamic = 'force-dynamic';

/** What the cart and checkout show. The order recomputes all of this again. */
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const priced = await priceItems(body && body.items);
  if (priced.error) return NextResponse.json({ error: priced.error }, { status: 422 });

  const quote = await quoteOffer({
    lines: priced.lines,
    code: body && body.code,
    phone: body && body.phone
  });

  const discount = Math.max(0, Math.min(quote.discount, priced.subtotal));
  return NextResponse.json({
    subtotal: priced.subtotal,
    delivery: priced.delivery,
    discount,
    total: priced.subtotal - discount + priced.delivery,
    applied: quote.applied,
    message: quote.message,
    rejected: quote.rejected
  });
}
