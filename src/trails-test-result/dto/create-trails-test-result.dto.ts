import { IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateTrailsTestResultDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsOptional()
  @IsString()
  trailTestA?: string;

  @IsOptional()
  @IsString()
  trailTestB?: string;

  @IsOptional()
  @IsString()
  assignedId?: string;

  @IsOptional()
  @IsNumber()
  trailTestAError?: number;

  @IsOptional()
  @IsNumber()
  trailTestBError?: number;
}
