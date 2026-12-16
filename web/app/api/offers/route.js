import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/auth';
import { listOffers, saveOffer, OfferError } from '../../../lib/offers';
import { bustCatalogueCache } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  return NextResponse.json({ offers: await listOffers() });
}

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  try {
    const offer = await saveOffer(body);
    bustCatalogueCache();
    revalidatePath('/shop');
    revalidatePath('/');
    return NextResponse.json({ offer, offers: await listOffers() });
  } catch (problem) {
    if (problem instanceof OfferError) return NextResponse.json({ error: problem.message }, { status: 422 });
    return NextResponse.json({ error: 'The offer could not be saved: ' + problem.message }, { status: 500 });
  }
}
