import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { TrailMakingSession } from './trails-session.entity';

@Entity('results')
export class TrailMakingResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  session_id: string;

  @Column({ type: 'uuid', nullable: true })
  user_id: string;

  @Column({ type: 'int' })
  score: number; // 0-100 scaled score

  @Column({ type: 'int', nullable: true })
  percentile: number;

  @Column({ type: 'int' })
  completion_time_ms: number;

  @Column({ type: 'int', default: 0 })
  error_count: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  accuracy_pct: number;

  @Column({ type: 'int', nullable: true })
  avg_reaction_ms: number;

  @Column({ type: 'text', nullable: true })
  interpretation: string;

  @Column({ type: 'jsonb', nullable: true })
  recommendations: string[];

  @Column({ type: 'varchar', length: 1, default: 'A' })
  part: string; // 'A' or 'B'

  @CreateDateColumn({ type: 'timestamptz' })
  completed_at: Date;

  @ManyToOne(() => TrailMakingSession)
  @JoinColumn({ name: 'session_id' })
  session: TrailMakingSession;
}
