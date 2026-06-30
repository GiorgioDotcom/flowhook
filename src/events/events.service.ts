import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WebhookEvent } from './entities/event.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(WebhookEvent)
    private readonly events: Repository<WebhookEvent>,
  ) {}

  recordEvent(
    endpointId: string,
    payload: unknown,
    headers: Record<string, string>,
  ): Promise<WebhookEvent> {
    return this.events.save(
      this.events.create({ endpointId, payload, headers }),
    );
  }

  /** Recent events for an endpoint, with their delivery results. */
  listByEndpoint(endpointId: string, limit = 50): Promise<WebhookEvent[]> {
    return this.events.find({
      where: { endpointId },
      relations: { deliveries: true },
      order: { receivedAt: 'DESC' },
      take: limit,
    });
  }

  async getEvent(id: string): Promise<WebhookEvent> {
    const event = await this.events.findOne({
      where: { id },
      relations: { deliveries: true },
    });
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }
}
