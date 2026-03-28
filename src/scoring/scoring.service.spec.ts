import { TrailMakingScoringService } from './scoring.service';

describe('TrailMakingScoringService', () => {
  let service: TrailMakingScoringService;

  beforeEach(() => {
    service = new TrailMakingScoringService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateTrailAScore', () => {
    it('should return high score for fast completion with no errors', () => {
      // Optimal time ~25 seconds = 25,000ms, 0 errors
      const score = service.calculateTrailAScore(25000, 0);
      expect(score).toBeGreaterThan(80);
    });

    it('should return lower score for slow completion', () => {
      // 150 seconds = 150,000ms
      const score = service.calculateTrailAScore(150000, 0);
      expect(score).toBeLessThan(20);
    });

    it('should penalize errors', () => {
      const scoreWithNoErrors = service.calculateTrailAScore(50000, 0);
      const scoreWithErrors = service.calculateTrailAScore(50000, 3);
      expect(scoreWithErrors).toBeLessThan(scoreWithNoErrors);
    });

    it('should not return negative scores', () => {
      const score = service.calculateTrailAScore(300000, 100);
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it('should cap at 100', () => {
      const score = service.calculateTrailAScore(1000, 0); // Very fast
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe('calculateTrailBScore', () => {
    it('should return high score for fast completion with no errors', () => {
      const score = service.calculateTrailBScore(35000, 0);
      expect(score).toBeGreaterThan(75);
    });

    it('should penalize errors', () => {
      const scoreWithNoErrors = service.calculateTrailBScore(60000, 0);
      const scoreWithErrors = service.calculateTrailBScore(60000, 2);
      expect(scoreWithErrors).toBeLessThan(scoreWithNoErrors);
    });
  });

  describe('calculateTotalScore', () => {
    it('should weight Part B more heavily', () => {
      const totalA = service.calculateTotalScore(100, 0);
      const totalB = service.calculateTotalScore(0, 100);
      expect(totalB).toBeGreaterThan(totalA);
    });

    it('should return combined score', () => {
      const total = service.calculateTotalScore(80, 80);
      expect(total).toBeCloseTo(80, 0);
    });
  });

  describe('getInterpretation', () => {
    it('should return Excellent for high scores', () => {
      const result = service.getInterpretation(95);
      expect(result.category).toBe('Excellent');
    });

    it('should return Average for mid scores', () => {
      const result = service.getInterpretation(70);
      expect(result.category).toBe('Average');
    });

    it('should return Below Average for lower scores', () => {
      const result = service.getInterpretation(55);
      expect(result.category).toBe('Below Average');
    });

    it('should return Concerning for very low scores', () => {
      const result = service.getInterpretation(40);
      expect(result.category).toBe('Concerning');
    });

    it('should include recommendations', () => {
      const result = service.getInterpretation(70);
      expect(result.recommendations).toBeDefined();
      expect(result.recommendations.length).toBeGreaterThan(0);
    });
  });

  describe('calculateTrailATime', () => {
    it('should calculate time from sequence data', () => {
      // Format: "startTimestamp,midTimestamp,endTimestamp"
      const time = service.calculateTrailATime('1000,2000,3000');
      expect(time).toBe(2000);
    });

    it('should return 0 for invalid data', () => {
      const time = service.calculateTrailATime('');
      expect(time).toBe(0);
    });
  });

  describe('calculateTrailBTime', () => {
    it('should calculate time from sequence data', () => {
      const time = service.calculateTrailBTime('0,1500,3000,5000');
      expect(time).toBe(5000);
    });
  });
});
