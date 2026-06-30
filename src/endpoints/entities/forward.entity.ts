import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Endpoint } from './endpoint.entity';

/**
 * A destination an endpoint forwards to. Optional `transform` remaps the
 * incoming payload: { outputKey: 'dotted.input.path' }. Null = pass through raw.
 */
@Entity('forwards')
export class Forward {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Endpoint, (endpoint) => endpoint.forwards, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'endpoint_id' })
  endpoint: Endpoint;

  @Column({ name: 'endpoint_id' })
  endpointId: string;

  @Column()
  name: string;

  @Column()
  targetUrl: string;

  @Column({ default: 'POST' })
  method: string;

  @Column('jsonb', { default: () => "'{}'" })
  headers: Record<string, string>;

  @Column('jsonb', { nullable: true })
  transform: Record<string, string> | null;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
