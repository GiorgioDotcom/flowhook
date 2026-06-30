import { Controller, Get, Param } from '@nestjs/common';
import { EventsService } from './events.service';

@Controller('api')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get('endpoints/:id/events')
  listForEndpoint(@Param('id') id: string) {
    return this.events.listByEndpoint(id);
  }

  @Get('events/:id')
  getOne(@Param('id') id: string) {
    return this.events.getEvent(id);
  }
}
