import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
} from '@nestjs/common';
import { TrailsTestResultService } from './trails-test-result.service';
import { CreateTrailsTestResultDto } from './dto/create-trails-test-result.dto';
import { UpdateTrailsTestResultDto } from './dto/update-trails-test-result.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('Trail Making Test')
@Controller('trails-test-result')
export class TrailsTestResultController {
  constructor(private readonly trailsTestResultService: TrailsTestResultService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create a new Trail Making Test result' })
  @ApiResponse({ status: 200, description: 'Test result created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createTrailsTestResultDto: CreateTrailsTestResultDto) {
    const createdTest = await this.trailsTestResultService.create(createTrailsTestResultDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Test create successfully',
      data: createdTest,
    };
  }

  @Get(':testId')
  @ApiOperation({ summary: 'Fetch test result by ID' })
  @ApiParam({ name: 'testId', description: 'Test result UUID' })
  @ApiResponse({ status: 200, description: 'Test detail fetched successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Test not found' })
  async findOne(@Param('testId', ParseUUIDPipe) testId: string) {
    const fetchTest = await this.trailsTestResultService.fetchTestDetailById(testId);
    if (!fetchTest) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Test not found',
        data: null,
      };
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'Test detail fetch successfully',
      data: fetchTest,
    };
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Fetch all test results for a user' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'User test results fetched successfully' })
  async findAllByUser(@Param('userId') userId: string) {
    const results = await this.trailsTestResultService.findAllByUserId(userId);
    return {
      statusCode: HttpStatus.OK,
      message: 'User test results fetch successfully',
      data: results,
    };
  }
}
