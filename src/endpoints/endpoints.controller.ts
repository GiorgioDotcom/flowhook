import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateEndpointDto } from './dto/create-endpoint.dto';
import { CreateForwardDto } from './dto/create-forward.dto';
import { UpdateForwardDto } from './dto/update-forward.dto';
import { EndpointsService } from './endpoints.service';

@Controller('api/endpoints')
export class EndpointsController {
  constructor(private readonly service: EndpointsService) {}

  @Post()
  create(@Body() dto: CreateEndpointDto) {
    return this.service.createEndpoint(dto);
  }

  @Get()
  list() {
    return this.service.listEndpoints();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.getEndpoint(id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.service.deleteEndpoint(id);
  }

  @Post(':id/forwards')
  addForward(@Param('id') id: string, @Body() dto: CreateForwardDto) {
    return this.service.addForward(id, dto);
  }

  @Patch('forwards/:forwardId')
  updateForward(
    @Param('forwardId') forwardId: string,
    @Body() dto: UpdateForwardDto,
  ) {
    return this.service.updateForward(forwardId, dto);
  }

  @Delete('forwards/:forwardId')
  @HttpCode(204)
  removeForward(@Param('forwardId') forwardId: string) {
    return this.service.deleteForward(forwardId);
  }
}
