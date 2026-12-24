import 'reflect-metadata';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.ts';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // For `npm start`: serve the built web app too. On Vercel, vercel.json does this instead.
  app.useStaticAssets(fileURLToPath(new URL('../../web/dist', import.meta.url)));
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}

// No top-level await: Vercel opens the port only after this file has loaded, so waiting here would hang.
void bootstrap();
