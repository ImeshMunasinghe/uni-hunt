import '../src/env.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/client.ts';

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// upsert, so running the seed twice is safe
for (const event of [
  { slug: 'demo', name: 'Campus Hunt Demo', status: 'live' },
  { slug: 'secret-draft', name: 'Unpublished Hunt', status: 'draft' },
] as const) {
  await db.event.upsert({ where: { slug: event.slug }, create: event, update: event });
}
await db.$disconnect();
