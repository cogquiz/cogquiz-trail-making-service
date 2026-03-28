import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrailsTestResultService } from './trails-test-result.service';
import { TrailMakingSession } from './entities/trails-session.entity';
import { TrailMakingTrial } from './entities/trails-trial.entity';
import { TrailMakingResult } from './entities/trails-result.entity';
import { TrailMakingScoringService } from '../scoring/scoring.service';

describe('TrailsTestResultService', () => {
  let service: TrailsTestResultService;
  let sessionRepo: Repository<TrailMakingSession>;
  let trialRepo: Repository<TrailMakingTrial>;
  let resultRepo: Repository<TrailMakingResult>;
  let scoringService: TrailMakingScoringService;

  const mockSessionRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockTrialRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockResultRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockScoringService = {
    calculateTrailAScore: jest.fn(),
    calculateTrailBScore: jest.fn(),
    getInterpretation: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrailsTestResultService,
        {
          provide: getRepositoryToken(TrailMakingSession),
          useValue: mockSessionRepo,
        },
        {
          provide: getRepositoryToken(TrailMakingTrial),
          useValue: mockTrialRepo,
        },
        {
          provide: getRepositoryToken(TrailMakingResult),
          useValue: mockResultRepo,
        },
        {
          provide: TrailMakingScoringService,
          useValue: mockScoringService,
        },
      ],
    }).compile();

    service = module.get<TrailsTestResultService>(TrailsTestResultService);
    sessionRepo = module.get<Repository<TrailMakingSession>>(
      getRepositoryToken(TrailMakingSession),
    );
    trialRepo = module.get<Repository<TrailMakingTrial>>(
      getRepositoryToken(TrailMakingTrial),
    );
    resultRepo = module.get<Repository<TrailMakingResult>>(
      getRepositoryToken(TrailMakingResult),
    );
    scoringService = module.get<TrailMakingScoringService>(TrailMakingScoringService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('startSession', () => {
    it('should create a new session and return circles', async () => {
      const userId = 'user-123';
      const part: 'A' | 'B' = 'A';
      const mockSession = { id: 'session-123', user_id: userId, part, is_completed: false };

      mockSessionRepo.create.mockReturnValue(mockSession);
      mockSessionRepo.save.mockResolvedValue(mockSession);

      const result = await service.startSession(userId, part);

      expect(result.sessionId).toBe('session-123');
      expect(result.circles).toBeDefined();
      expect(result.circles.length).toBe(25); // Part A has 25 circles
      expect(mockSessionRepo.create).toHaveBeenCalled();
      expect(mockSessionRepo.save).toHaveBeenCalled();
    });

    it('should generate 26 circles for Part B', async () => {
      const userId = 'user-123';
      const part: 'A' | 'B' = 'B';
      const mockSession = { id: 'session-123', user_id: userId, part, is_completed: false };

      mockSessionRepo.create.mockReturnValue(mockSession);
      mockSessionRepo.save.mockResolvedValue(mockSession);

      const result = await service.startSession(userId, part);

      expect(result.circles.length).toBe(26); // Part B has 26 circles
    });
  });

  describe('recordTrial', () => {
    it('should record a trial correctly', async () => {
      const mockTrial = {
        id: 'trial-123',
        session_id: 'session-123',
        trial_index: 1,
        target_label: '1',
        user_response: '1',
        reaction_ms: 500,
        is_correct: true,
        is_error: false,
      };

      mockTrialRepo.create.mockReturnValue(mockTrial);
      mockTrialRepo.save.mockResolvedValue(mockTrial);

      const result = await service.recordTrial('session-123', 1, '1', '1', 500);

      expect(result).toEqual(mockTrial);
      expect(mockTrialRepo.create).toHaveBeenCalledWith({
        session_id: 'session-123',
        trial_index: 1,
        target_label: '1',
        user_response: '1',
        reaction_ms: 500,
        is_correct: true,
        is_error: false,
      });
    });

    it('should mark trial as error when response is wrong', async () => {
      const mockTrial = {
        id: 'trial-123',
        session_id: 'session-123',
        trial_index: 1,
        target_label: '1',
        user_response: '2',
        reaction_ms: 500,
        is_correct: false,
        is_error: true,
      };

      mockTrialRepo.create.mockReturnValue(mockTrial);
      mockTrialRepo.save.mockResolvedValue(mockTrial);

      const result = await service.recordTrial('session-123', 1, '1', '2', 500);

      expect(result.is_correct).toBe(false);
      expect(result.is_error).toBe(true);
    });
  });

  describe('submitResults', () => {
    it('should calculate score and create result', async () => {
      const sessionId = 'session-123';
      const userId = 'user-123';
      const completionTimeMs = 45000;
      const errorCount = 2;
      const part: 'A' | 'B' = 'A';

      mockScoringService.calculateTrailAScore.mockReturnValue(75);
      mockScoringService.getInterpretation.mockReturnValue({
        category: 'Average',
        recommendations: ['Test recommendation'],
      });
      mockSessionRepo.update.mockResolvedValue({ affected: 1 });
      mockResultRepo.create.mockReturnValue({
        id: 'result-123',
        session_id: sessionId,
        user_id: userId,
        score: 75,
        percentile: 50,
      });
      mockResultRepo.save.mockResolvedValue({
        id: 'result-123',
        session_id: sessionId,
        user_id: userId,
        score: 75,
        percentile: 50,
      });

      const result = await service.submitResults(sessionId, userId, completionTimeMs, errorCount, part);

      expect(mockScoringService.calculateTrailAScore).toHaveBeenCalledWith(completionTimeMs, errorCount);
      expect(mockSessionRepo.update).toHaveBeenCalled();
      expect(result.score).toBe(75);
    });
  });

  describe('getUserResults', () => {
    it('should return all results for a user', async () => {
      const userId = 'user-123';
      const mockResults = [
        { id: 'result-1', user_id: userId, score: 80 },
        { id: 'result-2', user_id: userId, score: 75 },
      ];

      mockResultRepo.find.mockResolvedValue(mockResults);

      const result = await service.getUserResults(userId);

      expect(result).toEqual(mockResults);
      expect(mockResultRepo.find).toHaveBeenCalledWith({
        where: { user_id: userId },
        order: { completed_at: 'DESC' },
      });
    });
  });
});
