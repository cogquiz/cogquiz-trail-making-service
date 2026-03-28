# CogQuiz Trail Making Service

Microservice for the Trail Making Test (TMT), part of the CogQuiz cognitive assessment platform.

## Overview

The Trail Making Test is a neuropsychological assessment that measures:
- **Part A**: Visual scanning, graphomotor speed, and number sequencing
- **Part B**: Visual-motor tracking, cognitive flexibility, and alternating attention

## Service Architecture

```
src/
├── main.ts                           # Application entry point
├── app.module.ts                     # Root module
├── middleware/
│   ├── logger.service.ts             # Winston-based logging
│   └── logger.module.ts              # Global logger module
├── scoring/
│   ├── scoring.service.ts            # Proprietary scoring algorithms
│   ├── scoring.module.ts             # Isolated scoring module
│   └── scoring.service.spec.ts       # Scoring tests
└── trails-test-result/
    ├── trails-test-result.module.ts  # Test module
    ├── trails-test-result.service.ts # Core business logic
    ├── trails-test-result.controller.ts # API endpoints
    ├── trails-test-result.service.spec.ts
    ├── dto/
    │   ├── create-trails-test-result.dto.ts
    │   └── update-trails-test-result.dto.ts
    └── entities/
        └── trails-test-result.entity.ts
```

## API Endpoints

### POST /trails-test-result
Create a new Trail Making Test result.

**Request Body:**
```json
{
  "userId": "uuid",
  "trailTestA": "1,2,3,4,5...",
  "trailTestB": "1-A,2-B,3-C...",
  "trailTestAError": 0,
  "trailTestBError": 1,
  "assignedId": "uuid"
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Test create successfully",
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "trailTestA": "...",
    "trailTestB": "...",
    "trailTestAError": 0,
    "trailTestBError": 1,
    "assignedId": "uuid",
    "lastModified": "2024-01-01T00:00:00.000Z"
  }
}
```

### GET /trails-test-result/:testId
Retrieve a specific test result by ID.

### GET /trails-test-result/user/:userId
Retrieve all test results for a specific user.

## Scoring Algorithms

The scoring algorithms are isolated in the `scoring/` module to protect proprietary IP:

- `calculateTrailAScore()`: Scores Part A based on time and errors
- `calculateTrailBScore()`: Scores Part B based on time and errors
- `calculateTotalScore()`: Combines A and B scores with weighting
- `getInterpretation()`: Provides cognitive performance category and recommendations

## Configuration

Environment variables (see `.env.example`):

```env
SERVICE_PORT=3005
SERVICE_NAME=cogquiz-trail-making-service
DB_TYPE=postgres
DB_HOST=<database_host>
DB_PORT=25060
DB_USERNAME=<username>
DB_PASSWORD=<password>
DATABASE=defaultdb
LOG_LEVEL=info
LOG_DIR=./logs
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run start:dev

# Run tests
npm test

# Build for production
npm run build

# Run in production
npm run start:prod
```

## Docker

```bash
# Build image
docker build -t cogquiz-trail-making-service:latest .

# Run container
docker run -p 3005:3005 --env-file .env cogquiz-trail-making-service:latest
```

## Database Schema

```sql
CREATE TABLE trails_test_result (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR NOT NULL,
    trail_test_a VARCHAR,
    trail_test_b VARCHAR,
    trail_test_a_error INT DEFAULT NULL,
    trail_test_b_error INT DEFAULT NULL,
    assigned_id VARCHAR,
    last_modified TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

## Swagger Documentation

Available at `http://localhost:3005/api/docs` when running.

## Extraction Process (Pilot Lessons)

This service was extracted from the monolithic CogQuiz API following these steps:

1. **Identified test module** - Located `trails-test-result` in monolith
2. **Analyzed dependencies** - Found `WinstonLoggerModule` and `User` entity dependencies
3. **Created standalone structure** - Set up independent NestJS application
4. **Extracted logger** - Created local logger service with same configuration
5. **Created scoring module** - Isolated proprietary algorithms in separate module
6. **Set up TypeORM** - Configured independent database connection
7. **Added Swagger** - API documentation at `/api/docs`
8. **Created Docker** - Containerized for deployment

### Key Decisions

- **Scoring algorithms isolated**: Moved to dedicated `scoring/` module for protection
- **Logger extracted**: Not dependent on shared logger service
- **TypeORM configured locally**: Each service manages its own entities
- **CORS enabled**: For frontend integration
- **ValidationPipe global**: DTOs validated on all requests
