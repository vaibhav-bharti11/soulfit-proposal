import { NextResponse } from 'next/server';
import { currentAdmin } from '../../../../lib/auth';
import { updateMediaAlt } from '../../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !body.path) return NextResponse.json({ error: 'No image given.' }, { status: 400 });
  await updateMediaAlt(body.path, String(body.alt || ''));
  return NextResponse.json({ ok: true });
}
