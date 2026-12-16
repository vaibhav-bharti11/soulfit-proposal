import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '../../../../lib/db';
import { currentAdmin } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const { slug } = await params;
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });

  const data = {};
  for (const field of ['title', 'dek', 'readingTime', 'imagePath', 'imageAlt']) {
    if (typeof body[field] === 'string' && body[field].trim()) data[field] = body[field].trim();
  }
  if (!Object.keys(data).length && typeof body.body !== 'string') {
    return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });
  }

  const article = await prisma.journalArticle.update({ where: { slug }, data });

  if (typeof body.body === 'string') {
    const blocks = body.body
      .split(/\n{2,}/)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((chunk) => (chunk.startsWith('## ') ? { type: 'h2', text: chunk.slice(3).trim() } : { type: 'p', text: chunk }));
    await prisma.$transaction(async (tx) => {
      await tx.journalBlock.deleteMany({ where: { articleId: article.id } });
      await tx.journalBlock.createMany({
        data: blocks.map((block, position) => ({ articleId: article.id, type: block.type, text: block.text, position }))
      });
    });
  }

  revalidatePath('/journal');
  revalidatePath('/journal/' + slug);
  return NextResponse.json({ ok: true });
}
