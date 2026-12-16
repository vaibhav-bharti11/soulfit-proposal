import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import prisma from './db';
import { verifyPassword } from './password.mjs';

export const SESSION_COOKIE = 'sf_admin';
const SESSION_DAYS = 7;

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function signIn(email, password, userAgent) {
  const user = await prisma.adminUser.findUnique({
    where: { email: String(email).trim().toLowerCase() }
  });
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;

  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.adminSession.create({
    data: { tokenHash: hashToken(token), adminUserId: user.id, expiresAt, userAgent: userAgent || null }
  });
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt
  });
  return user;
}

export async function currentAdmin() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { adminUser: true }
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return session.adminUser;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  jar.delete(SESSION_COOKIE);
}

export async function requireAdmin() {
  return currentAdmin();
}
