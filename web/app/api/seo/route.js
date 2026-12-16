import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { saveSeo, listSeo } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !body.pageKey || !String(body.title || '').trim() || !String(body.description || '').trim()) {
    return NextResponse.json({ error: 'A title and a description are both needed.' }, { status: 422 });
  }
  await saveSeo(body);
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, rows: await listSeo() });
}
