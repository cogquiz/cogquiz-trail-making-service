import { Injectable } from '@nestjs/common';

/**
 * Trail Making Test Scoring Service
 * 
 * This module contains proprietary scoring algorithms for the Trail Making Test.
 * These algorithms are extracted to allow independent versioning and protection.
 */
@Injectable()
export class TrailMakingScoringService {
  
  /**
   * Calculate Trail A score based on completion time and errors
   * Part A requires connecting numbers 1-25 in order
   */
  calculateTrailAScore(completionTimeMs: number, errors: number): number {
    // Base score from time (faster = better)
    // Optimal time is around 25-30 seconds, max reasonable time is 150 seconds
    const normalizedTime = Math.min(completionTimeMs / 1000, 150);
    const timeScore = Math.max(0, 100 - (normalizedTime * 0.67));
    
    // Error penalty (each error reduces score significantly)
    const errorPenalty = errors * 5;
    
    // Final score (0-100 scale)
    return Math.max(0, Math.min(100, timeScore - errorPenalty));
  }

  /**
   * Calculate Trail B score based on completion time and errors
   * Part B requires alternating between numbers (1-A, 2-B, 3-C, etc.)
   */
  calculateTrailBScore(completionTimeMs: number, errors: number): number {
    // Part B is typically harder, so time penalty is slightly less harsh
    const normalizedTime = Math.min(completionTimeMs / 1000, 180);
    const timeScore = Math.max(0, 100 - (normalizedTime * 0.56));
    
    // Error penalty (each error reduces score significantly)
    const errorPenalty = errors * 5;
    
    return Math.max(0, Math.min(100, timeScore - errorPenalty));
  }

  /**
   * Calculate total Trail Making Test score
   * Combines Part A and Part B scores
   */
  calculateTotalScore(trailAScore: number, trailBScore: number): number {
    // Total is weighted average: Part B is slightly more important
    return (trailAScore * 0.4) + (trailBScore * 0.6);
  }

  /**
   * Get interpretation of scores
   * Returns cognitive performance category
   */
  getInterpretation(totalScore: number): {
    category: string;
    description: string;
    recommendations: string[];
  } {
    if (totalScore >= 90) {
      return {
        category: 'Excellent',
        description: 'Above average cognitive processing speed and flexibility',
        recommendations: [
          'Continue engaging in cognitively stimulating activities',
          'Consider challenging yourself with more complex tasks'
        ]
      };
    } else if (totalScore >= 70) {
      return {
        category: 'Average',
        description: 'Normal cognitive processing speed and flexibility',
        recommendations: [
          'Maintain current lifestyle and cognitive activities',
          'Regular exercise can help maintain cognitive function'
        ]
      };
    } else if (totalScore >= 50) {
      return {
        category: 'Below Average',
        description: 'Slightly reduced cognitive processing speed or flexibility',
        recommendations: [
          'Consider cognitive training exercises',
          'Consult with a healthcare professional if concerns persist'
        ]
      };
    } else {
      return {
        category: 'Concerning',
        description: 'Significantly reduced cognitive performance',
        recommendations: [
          'Consult with a healthcare professional',
          'Request comprehensive neuropsychological evaluation',
          'Consider additional diagnostic testing'
        ]
      };
    }
  }

  /**
   * Calculate Trail A time from raw sequence data
   */
  calculateTrailATime(sequenceData: string): number {
    // Parse sequence data to extract timing
    // This is a placeholder - actual implementation would parse the sequence
    // Format expected: comma-separated timestamps for each number
    const timestamps = sequenceData.split(',').map(ts => parseInt(ts.trim(), 10));
    if (timestamps.length < 2) return 0;
    return timestamps[timestamps.length - 1] - timestamps[0];
  }

  /**
   * Calculate Trail B time from raw sequence data
   */
  calculateTrailBTime(sequenceData: string): number {
    // Parse sequence data to extract timing
    // Format expected: comma-separated timestamps for each number-letter pair
    const timestamps = sequenceData.split(',').map(ts => parseInt(ts.trim(), 10));
    if (timestamps.length < 2) return 0;
    return timestamps[timestamps.length - 1] - timestamps[0];
  }
}
