import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Endpoint } from '../../endpoints/entities/endpoint.entity';
import { Delivery } from './delivery.entity';

/** A single webhook received on an endpoint. */
@Entity('events')
export class WebhookEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Endpoint, (endpoint) => endpoint.events, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'endpoint_id' })
  endpoint: Endpoint;

  @Column({ name: 'endpoint_id' })
  endpointId: string;

  @Column('jsonb')
  payload: unknown;

  @Column('jsonb', { default: () => "'{}'" })
  headers: Record<string, string>;

  @OneToMany(() => Delivery, (delivery) => delivery.event)
  deliveries: Delivery[];

  @CreateDateColumn()
  receivedAt: Date;
}
