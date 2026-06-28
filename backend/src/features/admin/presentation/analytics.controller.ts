import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from '../application/analytics.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';

@Controller('admin/analytics')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('kpis')
  getKPIs() {
    return this.analyticsService.getKPIs();
  }

  @Get('charts')
  getCharts() {
    return this.analyticsService.getCharts();
  }
}
