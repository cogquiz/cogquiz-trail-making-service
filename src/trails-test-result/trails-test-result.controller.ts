import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
} from '@nestjs/common';
import { TrailsTestResultService } from './trails-test-result.service';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsIn, Min } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';

class StartTrailsDto {
  @IsString()
  part: 'A' | 'B';
}

class SubmitTrailsDto {
  @IsString()
  sessionId: string;

  @IsNumber()
  @Min(0)
  completionTimeMs: number;

  @IsNumber()
  @Min(0)
  errorCount: number;

  @IsString()
  @IsIn(['A', 'B'])
  part: 'A' | 'B';
}

class RecordTrialDto {
  @IsNumber()
  @Min(0)
  trialIndex: number;

  @IsString()
  targetLabel: string;

  @IsString()
  userResponse: string;

  @IsNumber()
  @Min(0)
  reactionMs: number;
}

@ApiTags('Trail Making Test')
@Controller('trails')
export class TrailsTestResultController {
  constructor(private readonly trailsTestResultService: TrailsTestResultService) {}

  @Post('start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start a new Trail Making Test session' })
  @ApiResponse({ status: 200, description: 'Session created with circle positions' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  async startSession(
    @Body() startDto: StartTrailsDto,
    @Query('userId') userId: string,
  ) {
    const result = await this.trailsTestResultService.startSession(userId, startDto.part);
    return {
      statusCode: HttpStatus.OK,
      message: 'Session started successfully',
      data: result,
    };
  }

  @Post('trial')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record a single trial (circle tap)' })
  @ApiResponse({ status: 200, description: 'Trial recorded' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  async recordTrial(
    @Body() trialDto: RecordTrialDto & { sessionId: string },
  ) {
    const trial = await this.trailsTestResultService.recordTrial(
      trialDto.sessionId,
      trialDto.trialIndex,
      trialDto.targetLabel,
      trialDto.userResponse,
      trialDto.reactionMs,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Trial recorded',
      data: trial,
    };
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit test results and get scored response' })
  @ApiResponse({ status: 200, description: 'Results scored successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  async submitResults(
    @Body() submitDto: SubmitTrailsDto,
    @Query('userId') userId: string,
  ) {
    const result = await this.trailsTestResultService.submitResults(
      submitDto.sessionId,
      userId,
      submitDto.completionTimeMs,
      submitDto.errorCount,
      submitDto.part,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Results submitted successfully',
      data: result,
    };
  }

  @Get('results')
  @ApiOperation({ summary: 'Get all results for the authenticated user' })
  @ApiQuery({ name: 'userId', required: true, description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'Results retrieved successfully' })
  async getUserResults(@Query('userId') userId: string) {
    const results = await this.trailsTestResultService.getUserResults(userId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Results retrieved successfully',
      data: results,
    };
  }

  @Get('results/:sessionId')
  @ApiOperation({ summary: 'Get a specific test result by session ID' })
  @ApiParam({ name: 'sessionId', description: 'Session UUID' })
  @ApiResponse({ status: 200, description: 'Result retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Result not found' })
  async getResultBySessionId(@Param('sessionId', ParseUUIDPipe) sessionId: string) {
    const result = await this.trailsTestResultService.getResultBySessionId(sessionId);
    if (!result) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Result not found',
        data: null,
      };
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'Result retrieved successfully',
      data: result,
    };
  }

  @Get('session/:sessionId')
  @ApiOperation({ summary: 'Get session details with trials' })
  @ApiParam({ name: 'sessionId', description: 'Session UUID' })
  @ApiResponse({ status: 200, description: 'Session retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async getSession(@Param('sessionId', ParseUUIDPipe) sessionId: string) {
    const session = await this.trailsTestResultService.getSession(sessionId);
    if (!session) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Session not found',
        data: null,
      };
    }
    const trials = await this.trailsTestResultService.getSessionTrials(sessionId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Session retrieved successfully',
      data: { session, trials },
    };
  }
}
