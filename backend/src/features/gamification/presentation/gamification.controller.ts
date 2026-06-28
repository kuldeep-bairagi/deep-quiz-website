import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { GamificationService } from '../application/gamification.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('gamification')
@UseGuards(JwtAuthGuard)
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Post('xp')
  grantXp(@Req() req: any, @Body('amount') amount: number) {
    return this.gamificationService.grantXp(req.user.id, amount);
  }

  @Post('streak')
  processStreak(@Req() req: any) {
    return this.gamificationService.processDailyLogin(req.user.id);
  }

  @Post('spin')
  spinWheel(@Req() req: any) {
    return this.gamificationService.spinWheel(req.user.id);
  }

  @Get('battle-pass')
  getBattlePass(@Req() req: any) {
    return this.gamificationService.getBattlePass(req.user.id);
  }
}
