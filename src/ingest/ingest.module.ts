import { Module } from '@nestjs/common';
import { EndpointsModule } from '../endpoints/endpoints.module';
import { EventsModule } from '../events/events.module';
import { IngestController } from './ingest.controller';

@Module({
  imports: [EndpointsModule, EventsModule],
  controllers: [IngestController],
})
export class IngestModule {}
