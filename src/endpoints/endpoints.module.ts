import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EndpointsController } from './endpoints.controller';
import { EndpointsService } from './endpoints.service';
import { Endpoint } from './entities/endpoint.entity';
import { Forward } from './entities/forward.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Endpoint, Forward])],
  controllers: [EndpointsController],
  providers: [EndpointsService],
  exports: [EndpointsService],
})
export class EndpointsModule {}
