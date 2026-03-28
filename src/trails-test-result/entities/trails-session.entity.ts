import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { TrailMakingTrial } from './trails-trial.entity';
import { TrailMakingResult } from './trails-result.entity';

@Entity('sessions')
export class TrailMakingSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  user_id: string;

  @Column({ type: 'varchar', length: 1, default: null })
  part: string; // 'A' or 'B'

  @Column({ type: 'boolean', default: false })
  is_completed: boolean;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn({ type: 'timestamptz' })
  started_at: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completed_at: Date;
}
