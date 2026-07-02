import { Module } from '@nestjs/common';
import { AdminController } from './presentation/admin.controller';
import { AnalyticsController } from './presentation/analytics.controller';
import { AdminService } from './application/admin.service';
import { AnalyticsService } from './application/analytics.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { QuestionsModule } from '../questions/questions.module';

@Module({
  imports: [PrismaModule, AiModule, QuestionsModule],
  controllers: [AdminController, AnalyticsController],
  providers: [AdminService, AnalyticsService],
})
export class AdminModule {}
