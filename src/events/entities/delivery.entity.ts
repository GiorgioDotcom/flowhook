import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Forward } from '../../endpoints/entities/forward.entity';
import { WebhookEvent } from './event.entity';

export enum DeliveryStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
}

/** The result of forwarding one event to one destination. */
@Entity('deliveries')
export class Delivery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => WebhookEvent, (event) => event.deliveries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'event_id' })
  event: WebhookEvent;

  @Column({ name: 'event_id' })
  eventId: string;

  @ManyToOne(() => Forward, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'forward_id' })
  forward: Forward | null;

  @Column({ name: 'forward_id', nullable: true })
  forwardId: string | null;

  /** Snapshot of the target at delivery time (forward may change/delete later). */
  @Column()
  targetUrl: string;

  @Column({
    type: 'enum',
    enum: DeliveryStatus,
    default: DeliveryStatus.PENDING,
  })
  status: DeliveryStatus;

  @Column({ type: 'int', nullable: true })
  httpStatus: number | null;

  @Column({ type: 'text', nullable: true })
  responseSnippet: string | null;

  @Column({ type: 'text', nullable: true })
  error: string | null;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @CreateDateColumn()
  createdAt: Date;
}
