import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Forward } from '../endpoints/entities/forward.entity';
import { Delivery, DeliveryStatus } from './entities/delivery.entity';
import { WebhookEvent } from './entities/event.entity';
import { applyTransform } from './transform';

const TIMEOUT_MS = 10_000;
const SNIPPET_LEN = 500;

@Injectable()
export class DispatchService {
  private readonly logger = new Logger(DispatchService.name);

  constructor(
    @InjectRepository(Delivery)
    private readonly deliveries: Repository<Delivery>,
  ) {}

  /** Forward one event to every given (active) destination, recording each result. */
  async dispatch(event: WebhookEvent, forwards: Forward[]): Promise<void> {
    await Promise.all(forwards.map((f) => this.deliverOne(event, f)));
  }

  private async deliverOne(
    event: WebhookEvent,
    forward: Forward,
  ): Promise<void> {
    const delivery = await this.deliveries.save(
      this.deliveries.create({
        eventId: event.id,
        forwardId: forward.id,
        targetUrl: forward.targetUrl,
        status: DeliveryStatus.PENDING,
        attempts: 1,
      }),
    );

    const body = applyTransform(event.payload, forward.transform);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(forward.targetUrl, {
        method: forward.method,
        headers: { 'content-type': 'application/json', ...forward.headers },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = (await res.text()).slice(0, SNIPPET_LEN);
      delivery.httpStatus = res.status;
      delivery.responseSnippet = text;
      delivery.status = res.ok ? DeliveryStatus.SUCCESS : DeliveryStatus.FAILED;
      if (!res.ok) delivery.error = `HTTP ${res.status}`;
    } catch (err) {
      delivery.status = DeliveryStatus.FAILED;
      delivery.error =
        (err as Error).name === 'AbortError'
          ? `timeout after ${TIMEOUT_MS}ms`
          : (err as Error).message;
      this.logger.warn(`Delivery to ${forward.targetUrl} failed: ${delivery.error}`);
    } finally {
      clearTimeout(timer);
    }

    await this.deliveries.save(delivery);
  }
}
