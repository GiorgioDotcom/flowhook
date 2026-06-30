import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Endpoint } from './endpoints/entities/endpoint.entity';
import { Forward } from './endpoints/entities/forward.entity';
import { EndpointsModule } from './endpoints/endpoints.module';
import { Delivery } from './events/entities/delivery.entity';
import { WebhookEvent } from './events/entities/event.entity';
import { EventsModule } from './events/events.module';
import { IngestModule } from './ingest/ingest.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: [Endpoint, Forward, WebhookEvent, Delivery],
        // MVP: auto-sync schema. Switch to migrations before any real deploy.
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    EndpointsModule,
    EventsModule,
    IngestModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
