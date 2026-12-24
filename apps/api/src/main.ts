import 'reflect-metadata';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.ts';

const app = await NestFactory.create<NestExpressApplication>(AppModule);
// The API also serves the built web app, so everything shares one address and cookies just work.
app.useStaticAssets(fileURLToPath(new URL('../../web/dist', import.meta.url)));
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 3000);
