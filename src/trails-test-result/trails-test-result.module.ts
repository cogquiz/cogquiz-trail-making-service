import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrailsTestResultService } from './trails-test-result.service';
import { TrailsTestResultController } from './trails-test-result.controller';
import { TrailMakingSession } from './entities/trails-session.entity';
import { TrailMakingTrial } from './entities/trails-trial.entity';
import { TrailMakingResult } from './entities/trails-result.entity';
import { ScoringModule } from '../scoring/scoring.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TrailMakingSession, TrailMakingTrial, TrailMakingResult]),
    ScoringModule,
  ],
  controllers: [TrailsTestResultController],
  providers: [TrailsTestResultService],
  exports: [TrailsTestResultService],
})
export class TrailsTestResultModule {}
