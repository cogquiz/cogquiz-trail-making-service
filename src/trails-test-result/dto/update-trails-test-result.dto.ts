import { PartialType } from '@nestjs/mapped-types';
import { CreateTrailsTestResultDto } from './create-trails-test-result.dto';

export class UpdateTrailsTestResultDto extends PartialType(CreateTrailsTestResultDto) {}
