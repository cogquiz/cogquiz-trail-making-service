import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from './middleware/logger.module';
import { TrailsTestResultModule } from './trails-test-result/trails-test-result.module';
import { TrailMakingSession } from './trails-test-result/entities/trails-session.entity';
import { TrailMakingTrial } from './trails-test-result/entities/trails-trial.entity';
import { TrailMakingResult } from './trails-test-result/entities/trails-result.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    LoggerModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DATABASE,
      ssl: {
        rejectUnauthorized: false,
      },
      entities: [TrailMakingSession, TrailMakingTrial, TrailMakingResult],
      synchronize: false, // Disable in production - use migrations
      schema: 'trail_making',
    }),
    TrailsTestResultModule,
  ],
})
export class AppModule {}
