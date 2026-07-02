import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { ProgressService } from '../application/progress.service';

@Controller('users/me/progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('summary')
  async getSummary(@Req() req: any) {
    return this.progressService.getOverallStats(req.user.userId);
  }

  @Get('categories')
  async getCategories(@Req() req: any) {
    return this.progressService.getCategoryProgress(req.user.userId);
  }

  @Get('history')
  async getHistory(@Req() req: any) {
    return this.progressService.getActivityHistory(req.user.userId);
  }
}
