import { NextResponse } from 'next/server';
import { signIn, signOut } from '../../../lib/auth';

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = body && String(body.email || '');
  const password = body && String(body.password || '');
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }
  const user = await signIn(email, password, request.headers.get('user-agent'));
  if (!user) {
    return NextResponse.json({ error: 'That email and password do not match a desk account.' }, { status: 401 });
  }
  return NextResponse.json({ ok: true, name: user.name });
}

export async function DELETE() {
  await signOut();
  return NextResponse.json({ ok: true });
}
