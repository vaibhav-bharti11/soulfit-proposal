import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../../lib/auth';
import { listOffers, saveOffer, deleteOffer, OfferError } from '../../../../lib/offers';
import { bustCatalogueCache } from '../../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  try {
    const offer = await saveOffer(body, id);
    bustCatalogueCache();
    revalidatePath('/shop');
    revalidatePath('/');
    return NextResponse.json({ offer, offers: await listOffers() });
  } catch (problem) {
    if (problem instanceof OfferError) return NextResponse.json({ error: problem.message }, { status: 422 });
    return NextResponse.json({ error: 'The offer could not be saved: ' + problem.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { id } = await params;
  try {
    const result = await deleteOffer(id);
    bustCatalogueCache();
    revalidatePath('/shop');
    return NextResponse.json({ ok: true, ...result, offers: await listOffers() });
  } catch (problem) {
    return NextResponse.json({ error: 'The offer could not be deleted: ' + problem.message }, { status: 500 });
  }
}
