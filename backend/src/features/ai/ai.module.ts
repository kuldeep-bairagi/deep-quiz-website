import { Module } from '@nestjs/common';
import { AiController } from './presentation/ai.controller';
import { AiService } from './application/ai.service';
import { QuestionsModule } from '../questions/questions.module';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [QuestionsModule, PrismaModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
