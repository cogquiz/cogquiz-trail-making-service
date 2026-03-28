import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class TrailsTestResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  user_id: string;

  @Column({ type: 'varchar', default: null })
  trailTestA: string;

  @Column({ type: 'varchar', default: null })
  trailTestB: string;

  @Column({ type: 'int', default: null })
  trailTestAError: number;

  @Column({ type: 'int', default: null })
  trailTestBError: number;

  @Column({ type: 'varchar', default: null })
  assignedId: string;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  lastModified: Date;
}
