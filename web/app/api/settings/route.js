import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { saveSettings } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });
  const clean = {};
  for (const [key, value] of Object.entries(body)) {
    if (!key.startsWith('site.')) continue;
    clean[key] = String(value);
  }
  if (clean['site.deliveryThreshold'] !== undefined && !Number.isFinite(Number(clean['site.deliveryThreshold']))) {
    return NextResponse.json({ error: 'The free delivery threshold must be a number.' }, { status: 422 });
  }
  if (clean['site.deliveryFee'] !== undefined && !Number.isFinite(Number(clean['site.deliveryFee']))) {
    return NextResponse.json({ error: 'The delivery fee must be a number.' }, { status: 422 });
  }
  const settings = await saveSettings(clean);
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, settings });
}
