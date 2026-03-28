# CogQuiz Trail Making Service

Microservice for the Trail Making Test (TMT), part of the CogQuiz cognitive assessment platform.

## Overview

The Trail Making Test is a neuropsychological assessment that measures:
- **Part A**: Visual scanning, graphomotor speed, and number sequencing (1-25)
- **Part B**: Visual-motor tracking, cognitive flexibility, and alternating attention (1-A, 2-B, 3-C...)

## Architecture

This service follows the [CogQuiz Microservice Architecture](https://github.com/cogquiz/cogquiz-api-gateway) specification.

### Database Schema

Uses the `trail_making` PostgreSQL schema with tables:
- `sessions` - Test session tracking
- `trials` - Individual circle taps
- `results` - Final scored results

```
src/
├── main.ts                              # Bootstrap + Swagger
├── app.module.ts                        # Root module
├── middleware/
│   ├── logger.service.ts                # Winston logging
│   └── logger.module.ts
├── scoring/
│   ├── scoring.service.ts               # Proprietary scoring algorithms (PROTECTED)
│   ├── scoring.module.ts
│   └── scoring.service.spec.ts
└── trails-test-result/
    ├── trails-test-result.module.ts
    ├── trails-test-result.service.ts     # Core business logic
    ├── trails-test-result.controller.ts # API endpoints
    ├── trails-test-result.service.spec.ts
    └── entities/
        ├── trails-session.entity.ts
        ├── trails-trial.entity.ts
        └── trails-result.entity.ts
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /trails/start | Start a new test session |
| POST | /trails/trial | Record a single trial (circle tap) |
| POST | /trails/submit | Submit results and get score |
| GET | /trails/results | Get all results for a user |
| GET | /trails/results/:sessionId | Get specific result |
| GET | /trails/session/:sessionId | Get session with trials |

### Start Session

```bash
POST /trails/start?userId=<uuid>
Content-Type: application/json

{ "part": "A" }  # or "B"
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Session started successfully",
  "data": {
    "sessionId": "uuid",
    "circles": [
      { "id": 1, "label": "1", "x": 100, "y": 200, "radius": 25 },
      ...
    ]
  }
}
```

### Submit Results

```bash
POST /trails/submit?userId=<uuid>
Content-Type: application/json

{
  "sessionId": "uuid",
  "completionTimeMs": 45000,
  "errorCount": 2,
  "part": "A"
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Results submitted successfully",
  "data": {
    "id": "uuid",
    "score": 75,
    "percentile": 50,
    "completion_time_ms": 45000,
    "error_count": 2,
    "accuracy_pct": 92.0,
    "avg_reaction_ms": 1800,
    "interpretation": "Average",
    "recommendations": ["..."],
    "part": "A"
  }
}
```

## Scoring

The scoring algorithms are in the `scoring/` module for IP protection:

- **Time-based scoring**: Faster completion = higher score
- **Error penalty**: Each error reduces score by 5 points
- **Percentile calculation**: Based on normative data
- **Interpretations**: Excellent, Average, Below Average, Concerning

## Configuration

```env
SERVICE_PORT=3005
DB_HOST=<digital_ocean_host>
DB_PORT=25060
DB_USERNAME=doadmin
DB_PASSWORD=<password>
DATABASE=defaultdb
LOG_LEVEL=info
```

## Development

```bash
npm install --legacy-peer-deps
npm run start:dev
npm test
npm run build
```

## Database Migration

Run the migration against the shared database:

```bash
psql $DATABASE_URL -f migrations/001_create_trail_making_schema.sql
```

## Docker

```bash
docker build -t cogquiz-trail-making-service:latest .
docker run -p 3005:3005 --env-file .env cogquiz-trail-making-service:latest
```

## Swagger Documentation

Available at `http://localhost:3005/api/docs` when running.

## Extraction Lessons (Pilot)

1. **Schema isolation**: Each service uses its own PostgreSQL schema
2. **Sessions/Trials/Results**: Standard pattern for trial-based tests
3. **Scoring isolated**: Proprietary algorithms in separate module
4. **Circle generation**: Server-side position generation for consistency
5. **Percentile calculation**: Simplified - would use age/education norms in production

## Next Services

Following the [architecture extraction order](https://github.com/cogquiz/cogquiz-api-gateway):
1. ~~Trail Making Service~~ ✅
2. N-Back Service
3. Stroop Service
4. Syllogisms Service
5. Card Sort Service
6. London Service
7. Hanoi Service
