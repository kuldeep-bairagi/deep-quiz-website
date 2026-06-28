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

## Getting Started

1. Clone the repository.
2. Set up a local PostgreSQL instance on `localhost:5432`.
3. Fill out the `.env` files in both `/frontend` and `/backend` with your Stripe/Razorpay/Gemini keys.
4. Run `npx prisma db push` in the backend.
5. Run `npm run dev` in both directories!
