import { Controller, Get } from '@nestjs/common';
import { GamificationService } from '../application/gamification.service';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('global')
  getGlobalLeaderboard() {
    return this.gamificationService.getGlobalLeaderboard();
  }
}
