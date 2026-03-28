import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrailsTestResultService } from './trails-test-result.service';
import { TrailsTestResult } from './entities/trails-test-result.entity';

describe('TrailsTestResultService', () => {
  let service: TrailsTestResultService;
  let repository: Repository<TrailsTestResult>;

  const mockRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrailsTestResultService,
        {
          provide: getRepositoryToken(TrailsTestResult),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TrailsTestResultService>(TrailsTestResultService);
    repository = module.get<Repository<TrailsTestResult>>(
      getRepositoryToken(TrailsTestResult),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new test result', async () => {
      const createDto = {
        userId: 'user-123',
        trailTestA: '1,2,3,4,5',
        trailTestB: '1-A,2-B,3-C',
        trailTestAError: 0,
        trailTestBError: 1,
        assignedId: 'assign-123',
      };

      const expectedResult = {
        id: 'test-id-123',
        ...createDto,
        lastModified: new Date(),
      };

      mockRepository.save.mockResolvedValue(expectedResult);

      const result = await service.create(createDto);

      expect(result).toEqual(expectedResult);
      expect(mockRepository.save).toHaveBeenCalled();
    });
  });

  describe('fetchTestDetailById', () => {
    it('should return a test result by id', async () => {
      const testId = 'test-id-123';
      const expectedResult = {
        id: testId,
        user_id: 'user-123',
        trailTestA: '1,2,3',
        trailTestB: '1-A,2-B',
        trailTestAError: 0,
        trailTestBError: 0,
        assignedId: 'assign-123',
        lastModified: new Date(),
      };

      mockRepository.findOne.mockResolvedValue(expectedResult);

      const result = await service.fetchTestDetailById(testId);

      expect(result).toEqual(expectedResult);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: testId } });
    });

    it('should return null if test not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.fetchTestDetailById('non-existent-id');

      expect(result).toBeNull();
    });
  });

  describe('findAllByUserId', () => {
    it('should return all test results for a user', async () => {
      const userId = 'user-123';
      const expectedResults = [
        { id: 'test-1', user_id: userId, trailTestA: '1,2,3' },
        { id: 'test-2', user_id: userId, trailTestA: '4,5,6' },
      ];

      mockRepository.find.mockResolvedValue(expectedResults);

      const result = await service.findAllByUserId(userId);

      expect(result).toEqual(expectedResults);
      expect(mockRepository.find).toHaveBeenCalledWith({ where: { user_id: userId } });
    });
  });
});
