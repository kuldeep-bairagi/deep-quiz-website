import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getKPIs() {
    // 1. Total Revenue (Sum of PAID invoices)
    const revenueAgg = await this.prisma.invoice.aggregate({
      _sum: { amount: true },
      where: { status: 'PAID' },
    });
    const totalRevenue = revenueAgg._sum.amount || 0;

    // 2. Active Users (Users who logged in or created an account recently)
    // For MVP, just Total Users
    const totalUsers = await this.prisma.user.count();

    // 3. Quiz Completion Rate
    const totalSessions = await this.prisma.quizSession.count();
    const completedSessions = await this.prisma.quizSession.count({
      where: { status: 'COMPLETED' },
    });
    const completionRate =
      totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

    // 4. MRR (Monthly Recurring Revenue)
    // For MVP, sum of invoices in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const mrrAgg = await this.prisma.invoice.aggregate({
      _sum: { amount: true },
      where: { status: 'PAID', createdAt: { gte: thirtyDaysAgo } },
    });
    const mrr = mrrAgg._sum.amount || 0;

    return {
      totalRevenue,
      totalUsers,
      completionRate: Math.round(completionRate * 10) / 10,
      mrr,
    };
  }

  async getCharts() {
    // 1. Revenue Over Time (Group by day for the last 7 days)
    // Since Prisma lacks robust native date-truncation grouping across all DBs without raw SQL,
    // we'll fetch recent records and aggregate in JS for this MVP.
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentInvoices = await this.prisma.invoice.findMany({
      where: { status: 'PAID', createdAt: { gte: sevenDaysAgo } },
      select: { amount: true, createdAt: true },
    });

    const recentUsers = await this.prisma.user.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    });

    const revenueMap: Record<string, number> = {};
    const growthMap: Record<string, number> = {};

    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      revenueMap[dateStr] = 0;
      growthMap[dateStr] = 0;
    }

    recentInvoices.forEach((inv) => {
      const dateStr = inv.createdAt.toISOString().split('T')[0];
      if (revenueMap[dateStr] !== undefined) revenueMap[dateStr] += inv.amount;
    });

    recentUsers.forEach((u) => {
      const dateStr = u.createdAt.toISOString().split('T')[0];
      if (growthMap[dateStr] !== undefined) growthMap[dateStr] += 1;
    });

    const revenueData = Object.keys(revenueMap).map((date) => ({
      date,
      revenue: revenueMap[date],
    }));

    const growthData = Object.keys(growthMap).map((date) => ({
      date,
      users: growthMap[date],
    }));

    // 2. Quiz Funnel
    const funnelStarted = await this.prisma.quizSession.count();
    const funnelCompleted = await this.prisma.quizSession.count({
      where: { status: 'COMPLETED' },
    });
    const funnelAbandoned = await this.prisma.quizSession.count({
      where: { status: 'ABANDONED' },
    });

    // Fallback if no real data
    const funnelData =
      funnelStarted > 0
        ? [
            { name: 'Started', value: funnelStarted },
            { name: 'Completed', value: funnelCompleted },
            { name: 'Abandoned', value: funnelAbandoned },
          ]
        : [
            { name: 'Started', value: 1250 },
            { name: 'Completed', value: 890 },
            { name: 'Abandoned', value: 360 },
          ];

    return {
      revenueData,
      growthData,
      funnelData,
    };
  }
}
