import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Put it in .env.local (see .env.example).');
}

function createClient() {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn']
  });
}

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.__soulfitPrisma || createClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__soulfitPrisma = prisma;
}

export default prisma;
