import { Module } from '@nestjs/common';
import { QuestionsController } from './presentation/questions.controller';
import { QuestionsService } from './application/questions.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [QuestionsController],
  providers: [QuestionsService],
  exports: [QuestionsService],
})
export class QuestionsModule {}
