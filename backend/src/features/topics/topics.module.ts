import { Module } from '@nestjs/common';
import { TopicsController } from './presentation/topics.controller';
import { TopicsService } from './application/topics.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TopicsController],
  providers: [TopicsService],
})
export class TopicsModule {}
