import { Module } from '@nestjs/common';
import { TopicsController } from './presentation/topics.controller';
import { QuizzesController } from './presentation/quizzes.controller';
import { TopicsService } from './application/topics.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { ResultsModule } from '../results/results.module';

@Module({
  imports: [PrismaModule, ResultsModule],
  controllers: [TopicsController, QuizzesController],
  providers: [TopicsService],
})
export class TopicsModule {}
