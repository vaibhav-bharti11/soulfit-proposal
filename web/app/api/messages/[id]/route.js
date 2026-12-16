import { NextResponse } from 'next/server';
import { currentAdmin } from '../../../../lib/auth';
import { markMessageRead } from '../../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const message = await markMessageRead(id, body.read !== false);
  return NextResponse.json({ ok: true, message });
}
