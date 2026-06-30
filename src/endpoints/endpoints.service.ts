import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { CreateEndpointDto } from './dto/create-endpoint.dto';
import { CreateForwardDto } from './dto/create-forward.dto';
import { UpdateForwardDto } from './dto/update-forward.dto';
import { Endpoint } from './entities/endpoint.entity';
import { Forward } from './entities/forward.entity';

@Injectable()
export class EndpointsService {
  constructor(
    @InjectRepository(Endpoint)
    private readonly endpoints: Repository<Endpoint>,
    @InjectRepository(Forward)
    private readonly forwards: Repository<Forward>,
  ) {}

  createEndpoint(dto: CreateEndpointDto): Promise<Endpoint> {
    return this.endpoints.save(
      this.endpoints.create({
        name: dto.name,
        slug: randomBytes(8).toString('hex'),
      }),
    );
  }

  listEndpoints(): Promise<Endpoint[]> {
    return this.endpoints.find({ order: { createdAt: 'DESC' } });
  }

  async getEndpoint(id: string): Promise<Endpoint> {
    const endpoint = await this.endpoints.findOne({
      where: { id },
      relations: { forwards: true },
    });
    if (!endpoint) throw new NotFoundException(`Endpoint ${id} not found`);
    return endpoint;
  }

  /** Used by the ingest path; includes only active forwards. */
  async getActiveBySlug(slug: string): Promise<Endpoint | null> {
    return this.endpoints.findOne({
      where: { slug, active: true },
      relations: { forwards: true },
    });
  }

  async deleteEndpoint(id: string): Promise<void> {
    const res = await this.endpoints.delete(id);
    if (!res.affected) throw new NotFoundException(`Endpoint ${id} not found`);
  }

  async addForward(
    endpointId: string,
    dto: CreateForwardDto,
  ): Promise<Forward> {
    await this.getEndpoint(endpointId); // 404 if missing
    return this.forwards.save(
      this.forwards.create({
        endpointId,
        name: dto.name,
        targetUrl: dto.targetUrl,
        method: dto.method ?? 'POST',
        headers: dto.headers ?? {},
        transform: dto.transform ?? null,
        active: dto.active ?? true,
      }),
    );
  }

  async updateForward(id: string, dto: UpdateForwardDto): Promise<Forward> {
    const forward = await this.forwards.findOne({ where: { id } });
    if (!forward) throw new NotFoundException(`Forward ${id} not found`);
    Object.assign(forward, dto);
    return this.forwards.save(forward);
  }

  async deleteForward(id: string): Promise<void> {
    const res = await this.forwards.delete(id);
    if (!res.affected) throw new NotFoundException(`Forward ${id} not found`);
  }
}
