import { NextResponse } from 'next/server';
import { updateOrderStatus } from '../../../../lib/repo';
import { ORDER_STATUSES } from '../../../../lib/validate';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const { number } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'No status was sent.' }, { status: 400 });
  }
  const status = String((body && body.status) || '');
  if (!ORDER_STATUSES.some((item) => item.id === status)) {
    return NextResponse.json({ error: 'That is not a status an order can have.' }, { status: 422 });
  }
  const order = await updateOrderStatus(number, status);
  if (!order) {
    return NextResponse.json({ error: 'No order with that number.' }, { status: 404 });
  }
  return NextResponse.json({ order });
}
