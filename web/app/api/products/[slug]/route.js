import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../../lib/auth';
import { updateProduct, getProduct } from '../../../../lib/repo';

export const dynamic = 'force-dynamic';

const TEXT_FIELDS = ['name', 'localName', 'latin', 'kind', 'weightLabel', 'imagePath', 'imageAlt', 'tagline', 'summary'];

export async function PATCH(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const { slug } = await params;
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });

  const data = {};
  for (const field of TEXT_FIELDS) {
    if (typeof body[field] === 'string' && body[field].trim()) data[field] = body[field].trim();
  }
  if (body.price !== undefined) {
    const price = Number.parseInt(body.price, 10);
    if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: 'Price must be a number.' }, { status: 422 });
    data.price = price;
  }
  if (body.stock !== undefined) {
    const stock = Number.parseInt(body.stock, 10);
    if (!Number.isFinite(stock) || stock < 0) return NextResponse.json({ error: 'Stock must be a number.' }, { status: 422 });
    data.stock = stock;
  }
  if (!Object.keys(data).length) return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });

  const row = await updateProduct(slug, data);
  revalidatePath('/shop');
  revalidatePath('/shop/' + row.slug);
  revalidatePath('/');
  return NextResponse.json({ ok: true, product: await getProduct(row.slug) });
}
