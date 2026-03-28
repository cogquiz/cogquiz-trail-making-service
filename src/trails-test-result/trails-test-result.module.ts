import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrailsTestResultService } from './trails-test-result.service';
import { TrailsTestResultController } from './trails-test-result.controller';
import { TrailsTestResult } from './entities/trails-test-result.entity';
import { ScoringModule } from '../scoring/scoring.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TrailsTestResult]),
    ScoringModule,
  ],
  controllers: [TrailsTestResultController],
  providers: [TrailsTestResultService],
  exports: [TrailsTestResultService],
})
export class TrailsTestResultModule {}
