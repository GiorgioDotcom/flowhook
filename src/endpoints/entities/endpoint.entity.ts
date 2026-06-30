import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { WebhookEvent } from '../../events/entities/event.entity';
import { Forward } from './forward.entity';

/** An incoming webhook source. Producers POST to /hooks/:slug. */
@Entity('endpoints')
export class Endpoint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  /** Public, unguessable path segment used in the ingest URL. */
  @Column({ unique: true })
  slug: string;

  @Column({ default: true })
  active: boolean;

  @OneToMany(() => Forward, (forward) => forward.endpoint)
  forwards: Forward[];

  @OneToMany(() => WebhookEvent, (event) => event.endpoint)
  events: WebhookEvent[];

  @CreateDateColumn()
  createdAt: Date;
}
