# Event Management API

## Setup
1. Install dependencies: `npm install`
2. Configure `.env` with PostgreSQL details
3. Run: `npm run dev`

## Endpoints
- POST /api/events — Create event
- GET /api/events/:id — Get event details
- POST /api/events/:id/register — Register user
- POST /api/events/:id/cancel — Cancel registration
- GET /api/events/upcoming — List upcoming events
- GET /api/events/:id/stats — Get event stats
