# Production Deployment Guide

## 1. Infrastructure Requirements
To run the Next-Gen Quiz Platform in production, you will need:
- **Compute**: A container orchestration platform (Kubernetes, AWS ECS, or a VPS with Docker Compose).
- **Database**: Managed PostgreSQL 15+ (e.g., AWS RDS, Supabase).
- **Cache**: Managed Redis 7+ (e.g., AWS ElastiCache, Upstash).
- **Storage**: AWS S3 or equivalent for uploaded media (profile pictures, custom question images).

## 2. Environment Variables
Ensure the following variables are securely injected into your production environment:

### Backend
```env
DATABASE_URL="postgresql://user:pass@host:5432/db_name"
REDIS_HOST="redis.production.com"
REDIS_PORT="6379"
JWT_SECRET="generate-a-secure-random-string-here"
FRONTEND_URL="https://yourdomain.com"
GEMINI_API_KEY="your-google-ai-key"
STRIPE_SECRET_KEY="sk_live_..."
RAZORPAY_KEY_SECRET="your-secret"
```

### Frontend
```env
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"
NEXT_PUBLIC_STRIPE_KEY="pk_live_..."
```

## 3. Docker Deployment
You can use the provided `docker-compose.yml` to spin up the entire stack.
```bash
docker-compose up -d --build
```
*Note: In a true production environment, avoid running PostgreSQL and Redis within Docker alongside your stateless web nodes. Point your Docker containers to managed DB instances instead.*

## 4. Security & Compliance
- **Rate Limiting**: NestJS Throttler is configured to limit brute-force attacks (100 req/min). Adjust this in `app.module.ts` based on expected traffic.
- **Helmet**: Express Helmet is active, securing HTTP headers (CSP, XSS Protection, HSTS).
- **CORS**: Ensure `FRONTEND_URL` is set to exactly match your production domain to prevent unauthorized API access.
- **SSL/TLS**: Docker does not terminate SSL by default. Use an API Gateway, NGINX reverse proxy, or AWS ALB to handle HTTPS termination before traffic hits port 3001.

## 5. Maintenance
- **Prisma Migrations**: Run `npx prisma migrate deploy` in your deployment pipeline to safely apply schema changes.
- **Logging**: The Global Exception Filter logs raw errors to stdout. Use a log aggregator like Datadog or CloudWatch to ingest these container logs.
