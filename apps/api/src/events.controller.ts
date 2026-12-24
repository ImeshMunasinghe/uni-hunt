import type { EventSummary } from '@campus-hunt/shared';
import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PrismaService } from './prisma.service.ts';

@Controller('api/events')
export class EventsController {
  constructor(private readonly db: PrismaService) {}

  @Get(':slug')
  async get(@Param('slug') slug: string): Promise<EventSummary> {
    const event = await this.db.event.findFirst({
      where: { slug, status: { not: 'draft' } }, // drafts are not public
      select: { name: true, slug: true, status: true },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }
}
