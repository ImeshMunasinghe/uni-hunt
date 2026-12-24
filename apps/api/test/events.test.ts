import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AppModule } from '../src/app.module.ts';

// Uses the real database: run `npm run db:migrate` and `npm run db:seed` first.
let app: INestApplication;
let url: string;

beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0);
  url = await app.getUrl();
});
afterAll(() => app?.close());

test('returns a live event without internal fields', async () => {
  const res = await fetch(`${url}/api/events/demo`);
  expect(await res.json()).toEqual({ name: 'Campus Hunt Demo', slug: 'demo', status: 'live' });
});

test.each(['missing', 'secret-draft'])('hides %s', async (slug) => {
  expect((await fetch(`${url}/api/events/${slug}`)).status).toBe(404);
});
