import {
  Body,
  Controller,
  Headers,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { EndpointsService } from '../endpoints/endpoints.service';
import { DispatchService } from '../events/dispatch.service';
import { EventsService } from '../events/events.service';

const KEPT_HEADERS = [
  'content-type',
  'user-agent',
  'x-forwarded-for',
  'x-request-id',
];

@Controller('hooks')
export class IngestController {
  constructor(
    private readonly endpoints: EndpointsService,
    private readonly events: EventsService,
    private readonly dispatch: DispatchService,
  ) {}

  /** Public ingestion endpoint. Producers POST their webhook here. */
  @Post(':slug')
  @HttpCode(202)
  async ingest(
    @Param('slug') slug: string,
    @Body() payload: unknown,
    @Headers() headers: Record<string, string>,
  ) {
    const endpoint = await this.endpoints.getActiveBySlug(slug);
    if (!endpoint) {
      throw new NotFoundException('Unknown or inactive endpoint');
    }

    const event = await this.events.recordEvent(
      endpoint.id,
      payload ?? {},
      this.pickHeaders(headers),
    );

    const active = (endpoint.forwards ?? []).filter((f) => f.active);
    // Fire-and-forget: don't block the producer on downstream delivery.
    void this.dispatch.dispatch(event, active).catch(() => undefined);

    return { eventId: event.id, forwardsTriggered: active.length };
  }

  private pickHeaders(headers: Record<string, string>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const key of KEPT_HEADERS) {
      if (headers[key]) out[key] = headers[key];
    }
    return out;
  }
}
