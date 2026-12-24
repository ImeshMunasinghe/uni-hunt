import './src/env.ts';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.ts' },
  // Empty is fine for `prisma generate`, which never connects.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
