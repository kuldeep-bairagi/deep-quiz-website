import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import {
  LeaderboardService,
  LeaderboardPeriod,
  LeaderboardScope,
} from '../application/leaderboard.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('leaderboard')
@UseGuards(JwtAuthGuard)
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('advanced')
  getAdvancedLeaderboard(
    @Req() req: any,
    @Query('period') period: LeaderboardPeriod = LeaderboardPeriod.ALL_TIME,
    @Query('scope') scope: LeaderboardScope = LeaderboardScope.GLOBAL,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('search') search?: string,
  ) {
    return this.leaderboardService.getAdvancedLeaderboard(req.user.id, {
      period,
      scope,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      search,
    });
  }
}
