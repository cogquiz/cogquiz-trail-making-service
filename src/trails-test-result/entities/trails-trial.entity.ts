import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { TrailMakingSession } from './trails-session.entity';

@Entity('trials')
export class TrailMakingTrial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  session_id: string;

  @Column({ type: 'int' })
  trial_index: number;

  @Column({ type: 'varchar', length: 10, nullable: true })
  target_label: string; // e.g., "1", "2", "A", "B" for trail B

  @Column({ type: 'varchar', length: 50, nullable: true })
  user_response: string;

  @Column({ type: 'int', nullable: true })
  reaction_ms: number;

  @Column({ type: 'boolean', nullable: true })
  is_correct: boolean;

  @Column({ type: 'boolean', default: false })
  is_error: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @ManyToOne(() => TrailMakingSession)
  @JoinColumn({ name: 'session_id' })
  session: TrailMakingSession;
}
