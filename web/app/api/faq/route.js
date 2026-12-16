import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { saveFaqItem, deleteFaqItem, listFaq } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !String(body.question || '').trim() || !String(body.answer || '').trim()) {
    return NextResponse.json({ error: 'A question and an answer are both needed.' }, { status: 422 });
  }
  await saveFaqItem(body);
  revalidatePath('/faq');
  return NextResponse.json({ ok: true, items: await listFaq() });
}

export async function DELETE(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !body.id) return NextResponse.json({ error: 'No question given.' }, { status: 400 });
  await deleteFaqItem(body.id);
  revalidatePath('/faq');
  return NextResponse.json({ ok: true, items: await listFaq() });
}
