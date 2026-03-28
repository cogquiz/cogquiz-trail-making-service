import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrailMakingSession } from './entities/trails-session.entity';
import { TrailMakingTrial } from './entities/trails-trial.entity';
import { TrailMakingResult } from './entities/trails-result.entity';
import { TrailMakingScoringService } from '../scoring/scoring.service';

@Injectable()
export class TrailsTestResultService {
  constructor(
    @InjectRepository(TrailMakingSession)
    private readonly sessionRepo: Repository<TrailMakingSession>,
    @InjectRepository(TrailMakingTrial)
    private readonly trialRepo: Repository<TrailMakingTrial>,
    @InjectRepository(TrailMakingResult)
    private readonly resultRepo: Repository<TrailMakingResult>,
    private readonly scoringService: TrailMakingScoringService,
  ) {}

  /**
   * Start a new Trail Making Test session
   * Returns session ID and circle positions for the test
   */
  async startSession(userId: string, part: 'A' | 'B'): Promise<{ sessionId: string; circles: any[] }> {
    const session = this.sessionRepo.create({
      user_id: userId,
      part,
      is_completed: false,
      metadata: {},
    });
    
    const savedSession = await this.sessionRepo.save(session);
    
    // Generate circle positions based on part
    const circles = this.generateCirclePositions(part);
    
    return {
      sessionId: savedSession.id,
      circles,
    };
  }

  /**
   * Generate circle positions for the test
   * Part A: Numbers 1-25
   * Part B: Numbers 1-13 alternating with letters A-L
   */
  private generateCirclePositions(part: 'A' | 'B'): any[] {
    const circles = [];
    const canvasWidth = 800;
    const canvasHeight = 600;
    const margin = 50;
    const circleRadius = 25;

    if (part === 'A') {
      // Part A: Sequential numbers 1-25
      const positions = this.generateRandomPositions(25, canvasWidth, canvasHeight, margin);
      for (let i = 0; i < 25; i++) {
        circles.push({
          id: i + 1,
          label: String(i + 1),
          x: positions[i].x,
          y: positions[i].y,
          radius: circleRadius,
        });
      }
    } else {
      // Part B: Alternating numbers and letters (1-A, 2-B, 3-C, ... 13-M)
      const positions = this.generateRandomPositions(26, canvasWidth, canvasHeight, margin);
      const labels = [
        '1', 'A', '2', 'B', '3', 'C', '4', 'D', '5', 'E', '6', 'F', '7',
        'G', '8', 'H', '9', 'I', '10', 'J', '11', 'K', '12', 'L', '13'
      ];
      for (let i = 0; i < 26; i++) {
        circles.push({
          id: i + 1,
          label: labels[i],
          x: positions[i].x,
          y: positions[i].y,
          radius: circleRadius,
        });
      }
    }

    return circles;
  }

  /**
   * Generate random non-overlapping positions
   */
  private generateRandomPositions(count: number, width: number, height: number, margin: number): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = [];
    const minDistance = 60;
    let attempts = 0;
    const maxAttempts = 1000;

    while (positions.length < count && attempts < maxAttempts) {
      const x = margin + Math.random() * (width - 2 * margin);
      const y = margin + Math.random() * (height - 2 * margin);
      
      let valid = true;
      for (const pos of positions) {
        const dist = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
        if (dist < minDistance) {
          valid = false;
          break;
        }
      }
      
      if (valid) {
        positions.push({ x, y });
      }
      attempts++;
    }

    return positions;
  }

  /**
   * Record a trial (user tapped a circle)
   */
  async recordTrial(
    sessionId: string,
    trialIndex: number,
    targetLabel: string,
    userResponse: string,
    reactionMs: number,
  ): Promise<TrailMakingTrial> {
    const trial = this.trialRepo.create({
      session_id: sessionId,
      trial_index: trialIndex,
      target_label: targetLabel,
      user_response: userResponse,
      reaction_ms: reactionMs,
      is_correct: targetLabel === userResponse,
      is_error: targetLabel !== userResponse,
    });

    return this.trialRepo.save(trial);
  }

  /**
   * Submit test results and get scored response
   */
  async submitResults(
    sessionId: string,
    userId: string,
    completionTimeMs: number,
    errorCount: number,
    part: 'A' | 'B',
  ): Promise<TrailMakingResult> {
    // Calculate score using scoring service
    const score = part === 'A'
      ? this.scoringService.calculateTrailAScore(completionTimeMs, errorCount)
      : this.scoringService.calculateTrailBScore(completionTimeMs, errorCount);

    // Get percentile (simplified - would use normative data in production)
    const percentile = this.calculatePercentile(score, part);

    // Get interpretation
    const interpretationData = this.scoringService.getInterpretation(score);

    // Mark session as completed
    await this.sessionRepo.update(sessionId, {
      is_completed: true,
      completed_at: new Date(),
    });

    // Calculate accuracy percentage
    const totalExpectedTrials = part === 'A' ? 25 : 26;
    const correctTrials = totalExpectedTrials - errorCount;
    const accuracyPct = (correctTrials / totalExpectedTrials) * 100;

    // Create result
    const result = this.resultRepo.create({
      session_id: sessionId,
      user_id: userId,
      score,
      percentile,
      completion_time_ms: completionTimeMs,
      error_count: errorCount,
      accuracy_pct: accuracyPct,
      avg_reaction_ms: completionTimeMs / totalExpectedTrials,
      interpretation: interpretationData.category,
      recommendations: interpretationData.recommendations,
      part,
    });

    return this.resultRepo.save(result);
  }

  /**
   * Calculate percentile based on score
   * Simplified - real implementation would use age/education norms
   */
  private calculatePercentile(score: number, part: 'A' | 'B'): number {
    // Normalized score to percentile
    // This is a simplified mapping - real normative data would be used
    if (score >= 90) return 95;
    if (score >= 80) return 75;
    if (score >= 70) return 50;
    if (score >= 60) return 25;
    return 10;
  }

  /**
   * Get results for a user
   */
  async getUserResults(userId: string): Promise<TrailMakingResult[]> {
    return this.resultRepo.find({
      where: { user_id: userId },
      order: { completed_at: 'DESC' },
    });
  }

  /**
   * Get a specific result by session ID
   */
  async getResultBySessionId(sessionId: string): Promise<TrailMakingResult | null> {
    return this.resultRepo.findOne({
      where: { session_id: sessionId },
    });
  }

  /**
   * Get session by ID
   */
  async getSession(sessionId: string): Promise<TrailMakingSession | null> {
    return this.sessionRepo.findOne({
      where: { id: sessionId },
    });
  }

  /**
   * Get trials for a session
   */
  async getSessionTrials(sessionId: string): Promise<TrailMakingTrial[]> {
    return this.trialRepo.find({
      where: { session_id: sessionId },
      order: { trial_index: 'ASC' },
    });
  }
}
