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

## 3. Deployment Architecture

This project uses a unified **Docker Compose** architecture designed for a single-node VPS (e.g., DigitalOcean Droplet, AWS EC2) or scalable ECS clusters.

### Reverse Proxy (Nginx)
All traffic routes through an Nginx container exposing port `80` (and easily configured for `443` with Certbot/Let's Encrypt).
- `/api/*` -> Routes to NestJS Backend on port 3001.
- `/*` -> Routes to Next.js Frontend on port 3000.
Static assets (`/_next/static/`) are cached aggressively by Nginx.

### Startup
Run the following to start the production stack:
```bash
cp .env.example .env
# Edit .env with your production secrets
docker-compose build
docker-compose up -d
```
*Note: The backend Dockerfile automatically runs `npx prisma migrate deploy` before starting the NestJS application.*

## 4. Security & Compliance
- **Non-Root Containers**: Both frontend and backend Dockerfiles are configured to run as restricted, non-root users (`node`/`nextjs`).
- **Rate Limiting**: NestJS Throttler is bound globally, limiting brute-force attacks (100 req/min).
- **Helmet**: Express Helmet is active, securing HTTP headers (CSP, XSS Protection, HSTS).
- **CORS**: Configured strictly in `main.ts` to only allow traffic from the defined `FRONTEND_URL`.

## 5. CI/CD & Maintenance
- **GitHub Actions**: The `.github/workflows/main.yml` pipeline automatically lints, tests, and builds the Docker stack to verify readiness on every commit to `main`.
- **Logging**: Application logs are output to `stdout`. You can view them using `docker-compose logs -f`. For production, it's recommended to configure Docker's logging driver to forward logs to AWS CloudWatch, Datadog, or ELK.
- **Backups**: Ensure your PostgreSQL data volume (`pgdata`) is backed up regularly. If using a managed database, rely on their automated snapshot features.
