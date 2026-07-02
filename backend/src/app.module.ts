import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './features/users/users.module';
import { AuthModule } from './features/auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { CategoriesModule } from './features/categories/categories.module';
import { TopicsModule } from './features/topics/topics.module';
import { QuestionsModule } from './features/questions/questions.module';
import { AiModule } from './features/ai/ai.module';
import { ResultsModule } from './features/results/results.module';
import { GamificationModule } from './features/gamification/gamification.module';
import { ReviewModule } from './features/review/review.module';
import { SubscriptionsModule } from './features/subscriptions/subscriptions.module';
import { AdminModule } from './features/admin/admin.module';
import { LeaderboardModule } from './features/leaderboard/leaderboard.module';
import { CommunityModule } from './features/community/community.module';
import { SocialModule } from './features/social/social.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100, // 100 requests per minute
      },
    ]),
    CacheModule.register({
      isGlobal: true,
      ttl: 30000, // 30 seconds default
    }),
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    TopicsModule,
    QuestionsModule,
    AiModule,
    ResultsModule,
    GamificationModule,
    ReviewModule,
    SubscriptionsModule,
    AdminModule,
    LeaderboardModule,
    CommunityModule,
    SocialModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
