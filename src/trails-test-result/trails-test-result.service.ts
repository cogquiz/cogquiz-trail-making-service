import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrailsTestResult } from './entities/trails-test-result.entity';
import { CreateTrailsTestResultDto } from './dto/create-trails-test-result.dto';

@Injectable()
export class TrailsTestResultService {
  constructor(
    @InjectRepository(TrailsTestResult)
    private readonly trailTestResultTable: Repository<TrailsTestResult>,
  ) {}

  async fetchTestDetailById(testId: string): Promise<TrailsTestResult | null> {
    return this.trailTestResultTable.findOne({ where: { id: testId } });
  }

  async create(createTrailsTestResultDto: CreateTrailsTestResultDto): Promise<TrailsTestResult> {
    const testResult: TrailsTestResult = new TrailsTestResult();
    testResult.user_id = createTrailsTestResultDto.userId;
    testResult.trailTestA = createTrailsTestResultDto.trailTestA || '';
    testResult.trailTestB = createTrailsTestResultDto.trailTestB || '';
    testResult.trailTestAError = createTrailsTestResultDto.trailTestAError || 0;
    testResult.trailTestBError = createTrailsTestResultDto.trailTestBError || 0;
    testResult.assignedId = createTrailsTestResultDto.assignedId || '';
    testResult.lastModified = new Date();
    
    return this.trailTestResultTable.save(testResult);
  }

  async findAllByUserId(userId: string): Promise<TrailsTestResult[]> {
    return this.trailTestResultTable.find({ where: { user_id: userId } });
  }

  async update(id: string, updateData: Partial<TrailsTestResult>): Promise<TrailsTestResult> {
    await this.trailTestResultTable.update(id, {
      ...updateData,
      lastModified: new Date(),
    });
    return this.trailTestResultTable.findOne({ where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.trailTestResultTable.delete(id);
  }
}
