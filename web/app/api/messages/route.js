import { NextResponse } from 'next/server';
import { validateMessage } from '../../../lib/validate';
import { createMessage } from '../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'The message could not be read.' }, { status: 400 });
  }
  const check = validateMessage(body || {});
  if (!check.valid) {
    return NextResponse.json({ error: 'Some fields need a fix.', errors: check.errors }, { status: 422 });
  }
  const message = await createMessage(check.values);
  return NextResponse.json({ message }, { status: 201 });
}
