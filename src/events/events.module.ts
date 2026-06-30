import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DispatchService } from './dispatch.service';
import { Delivery } from './entities/delivery.entity';
import { WebhookEvent } from './entities/event.entity';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

@Module({
  imports: [TypeOrmModule.forFeature([WebhookEvent, Delivery])],
  controllers: [EventsController],
  providers: [EventsService, DispatchService],
  exports: [EventsService, DispatchService],
})
export class EventsModule {}
