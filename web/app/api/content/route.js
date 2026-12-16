import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { setBlock } from '../../../lib/repo';

const PATHS = {
  home: '/',
  shop: '/shop',
  story: '/story',
  journal: '/journal',
  contact: '/contact'
};

export async function PATCH(request) {
  const admin = await currentAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const page = body && String(body.page || '');
  const blockKey = body && String(body.blockKey || '');
  const value = body && String(body.value || '').trim();
  const kind = body && body.kind === 'image' ? 'image' : 'text';

  if (!page || !blockKey || !value) {
    return NextResponse.json({ error: 'Page, block and value are required.' }, { status: 400 });
  }
  if (value.length > 2000) {
    return NextResponse.json({ error: 'That is longer than a page block should be.' }, { status: 400 });
  }

  const block = await setBlock(page, blockKey, value, kind);
  if (PATHS[page]) revalidatePath(PATHS[page]);
  return NextResponse.json({ ok: true, block: { key: block.key, value: block.value } });
}
