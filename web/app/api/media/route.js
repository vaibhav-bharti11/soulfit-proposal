import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { uploadObject, deleteObject, publicUrl, BUCKET } from '../../../lib/storage';
import prisma from '../../../lib/db';
import { listMedia, recordMedia, removeMedia, bustCatalogueCache } from '../../../lib/repo';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'];

function safeName(name) {
  const base = String(name || 'image').toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');
  const stamp = Date.now().toString(36);
  return `${stamp}-${base}`.slice(0, 120);
}

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const items = await listMedia();
  return NextResponse.json({ items: items.map((item) => ({ ...item, url: publicUrl(item.path) })) });
}

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form && form.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: 'Use a JPG, PNG, WebP, AVIF or SVG.' }, { status: 415 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.byteLength > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'That file is over 10 MB.' }, { status: 413 });
  }

  const path = safeName(file.name);
  await uploadObject(path, bytes, file.type);
  const asset = await recordMedia({
    path,
    bucket: BUCKET,
    mimeType: file.type,
    bytes: bytes.byteLength,
    width: form.get('width') ? Number(form.get('width')) : null,
    height: form.get('height') ? Number(form.get('height')) : null,
    alt: form.get('alt') ? String(form.get('alt')) : null
  });
  revalidatePath('/admin/media');
  bustCatalogueCache();
  return NextResponse.json({ ok: true, asset: { ...asset, url: publicUrl(asset.path) } }, { status: 201 });
}

export async function DELETE(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const path = body && String(body.path || '');
  if (!path) return NextResponse.json({ error: 'No path given.' }, { status: 400 });

  const used = await prisma.contentBlock.count({ where: { kind: 'image', value: path } });
  if (used > 0 && !body.force) {
    return NextResponse.json({ error: `That image is used in ${used} place${used === 1 ? '' : 's'} on the site.`, used }, { status: 409 });
  }
  await deleteObject(path).catch(() => {});
  await removeMedia(path);
  revalidatePath('/admin/media');
  bustCatalogueCache();
  return NextResponse.json({ ok: true });
}
