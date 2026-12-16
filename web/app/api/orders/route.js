import { NextResponse } from 'next/server';
import { priceItems, createOrder } from '../../../lib/repo';
import { validateCheckout } from '../../../lib/validate';
import { OfferError } from '../../../lib/offers';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'The order details could not be read.' }, { status: 400 });
  }

  const check = validateCheckout(body && body.customer ? body.customer : {});
  if (!check.valid) {
    return NextResponse.json(
      { error: check.firstErrorLabel + ': ' + check.errors[check.firstError], errors: check.errors },
      { status: 422 }
    );
  }

  const priced = await priceItems(body && body.items);
  if (priced.error) {
    return NextResponse.json({ error: priced.error }, { status: 422 });
  }

  const { name, phone, email, line1, line2, city, state, pin, notes } = check.values;

  let order;
  try {
    order = await createOrder({
      customer: { name, phone, email },
      address: { line1, line2, city, state, pin },
      notes,
      code: body && body.code,
      items: priced.lines,
      subtotal: priced.subtotal,
      delivery: priced.delivery,
      total: priced.total
    });
  } catch (problem) {
    if (problem instanceof OfferError) {
      return NextResponse.json({ error: problem.message, offer: true }, { status: 422 });
    }
    return NextResponse.json({ error: problem.message || 'The order could not be placed.' }, { status: 422 });
  }

  return NextResponse.json({ order }, { status: 201 });
}
