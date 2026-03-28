import { Module } from '@nestjs/common';
import { TrailMakingScoringService } from './scoring.service';

@Module({
  providers: [TrailMakingScoringService],
  exports: [TrailMakingScoringService],
})
export class ScoringModule {}
