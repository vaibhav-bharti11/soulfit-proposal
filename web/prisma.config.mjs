// One place for the connection: DATABASE_URL from .env.local (or the shell).
//
// A clean clone has no .env.local, and `prisma generate` never opens a
// connection, so generation falls back to a local placeholder. Anything that
// really talks to Postgres (migrate, seed, the app) still needs the real value
// and fails loudly without it.
import { config } from 'dotenv';
config({ path: '.env.local' });
config();
import { defineConfig } from 'prisma/config';

const url = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/soulfit?schema=public';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.mjs' },
  datasource: { url },
});
