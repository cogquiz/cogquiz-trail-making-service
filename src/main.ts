import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AppLoggerService } from './middleware/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const logger = app.get(AppLoggerService);
  app.useLogger(logger);
  
  // Enable CORS
  app.enableCors();
  
  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  
  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('CogQuiz Trail Making Service')
    .setDescription('Microservice for Trail Making Test results')
    .setVersion('1.0')
    .addTag('Trail Making Test')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
  
  const port = process.env.SERVICE_PORT || 3005;
  
  await app.listen(port);
  logger.info(`Trail Making Service is running on port ${port}`, 'Bootstrap');
}

bootstrap();
