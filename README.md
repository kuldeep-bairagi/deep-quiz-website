# Advanced Next-Gen Quiz Platform

This repository contains the source code for a massive, scalable, and highly interactive Quiz & Learning platform.

## Architecture
- **Frontend**: Next.js 14, React, Tailwind CSS, Framer Motion, Recharts
- **Backend**: NestJS, Prisma, PostgreSQL
- **AI Engine**: Google Gemini AI Integration

## Features Developed

1. **Advanced Quiz Engine**
   - Fullscreen mode, keyboard shortcuts, strict timer enforcement, and anti-cheat tracking.
   
2. **AI-Powered Learning (Gemini API)**
   - **AI Tutor**: Personalized conversational bot.
   - **Study Plans**: Generates custom roadmaps based on weak topic detection.
   - **Flashcards & Quizzes**: Instantly generates learning materials on the fly.
   
3. **Gamification & Battle Pass**
   - **XP & Levels**: Earn XP for every correct answer.
   - **Streaks & Challenges**: Maintain daily streaks for multipliers.
   - **Seasons**: A robust Battle Pass system offering tier-based rewards (avatars, badges).

4. **Social & Community Hub**
   - **Global Feed**: Post tips, share results, and comment on peers' activities.
   - **Learning Groups**: Create or join specialized study groups.
   - **Real-time Messaging**: Direct messaging and global chat rooms.
   - **Head-to-Head Challenges**: Challenge friends to quiz battles with wagered coins.

5. **Advanced Leaderboards**
   - Filter rankings by Country, College, or State.
   - Toggle between All-Time, Monthly, and Weekly rankings.
   - Infinite scroll architecture.

6. **Subscription & Billing System**
   - **Multi-Gateway Strategy**: Seamlessly switch between Stripe and Razorpay.
   - **Dynamic Pricing**: Free, Pro, and Premium tiers with Coupon support.
   - **Dashboard**: View active status, cancel plans, and track PDF invoices.

7. **Admin Analytics Dashboard**
   - **Business Intelligence**: Real-time aggregation of Revenue, MRR, and User Growth.
   - **Visualizations**: Interactive Recharts for Quiz Funnels, Growth curves, and Activity Heatmaps.
   - **Content Management**: Bulk AI generation, CSV imports, and approval workflows.

## Getting Started (Local Development)

1. Clone the repository.
2. Copy `.env.example` to `.env` in the root, and configure it.
3. Start the entire stack in development mode:
   ```bash
   docker-compose -f docker-compose.yml up -d
   ```
   *(Note: The default docker-compose runs production builds via Nginx on port 80. For hot-reloading development, use `npm run dev` in both directories locally with a standalone Postgres instance).*
4. The application will be available at `http://localhost`.

## Production & CI/CD
This repository is fully configured for production:
- **Dockerized**: Multi-stage, non-root Dockerfiles for both frontend and backend.
- **Nginx Proxy**: Built-in Nginx reverse proxy routing API and Frontend traffic cleanly on port 80/443.
- **CI/CD**: GitHub Actions workflows (`.github/workflows/main.yml`) automatically Lint, Typecheck, Test, and Build the Docker stack on every push to `main`.
- **Security**: NestJS Throttler (Rate Limiting), Helmet (Headers), and strict CORS are enabled.

Please see `PRODUCTION.md` for detailed instructions on scaling, monitoring, and secrets management.
