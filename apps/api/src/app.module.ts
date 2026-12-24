import { Module } from '@nestjs/common';
import { EventsController } from './events.controller.ts';
import { PrismaService } from './prisma.service.ts';

@Module({ controllers: [EventsController], providers: [PrismaService] })
export class AppModule {}
