import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { saveNavItem, deleteNavItem, listNavGrouped } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  return NextResponse.json({ nav: await listNavGrouped() });
}

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !String(body.label || '').trim() || !String(body.href || '').trim()) {
    return NextResponse.json({ error: 'A label and a link are both needed.' }, { status: 422 });
  }
  await saveNavItem({
    id: body.id, area: body.area, column: body.column,
    label: String(body.label).trim(), href: String(body.href).trim(), position: Number(body.position) || 0
  });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, nav: await listNavGrouped() });
}

export async function DELETE(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !body.id) return NextResponse.json({ error: 'No item given.' }, { status: 400 });
  await deleteNavItem(body.id);
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, nav: await listNavGrouped() });
}
