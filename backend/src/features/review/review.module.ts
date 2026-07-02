import { Module } from '@nestjs/common';
import { ReviewController } from './presentation/review.controller';
import { ReviewService } from './application/review.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}
