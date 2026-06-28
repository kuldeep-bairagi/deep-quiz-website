import { Module } from '@nestjs/common';
import { LeaderboardService } from './application/leaderboard.service';
import { LeaderboardController } from './presentation/leaderboard.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
  exports: [LeaderboardService],
})
export class LeaderboardModule {}
