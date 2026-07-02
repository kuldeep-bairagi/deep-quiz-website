"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getKPIs() {
        const revenueAgg = await this.prisma.invoice.aggregate({
            _sum: { amount: true },
            where: { status: 'PAID' },
        });
        const totalRevenue = revenueAgg._sum.amount || 0;
        const totalUsers = await this.prisma.user.count();
        const totalSessions = await this.prisma.quizSession.count();
        const completedSessions = await this.prisma.quizSession.count({
            where: { status: 'COMPLETED' },
        });
        const completionRate = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;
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
        const revenueMap = {};
        const growthMap = {};
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            revenueMap[dateStr] = 0;
            growthMap[dateStr] = 0;
        }
        recentInvoices.forEach((inv) => {
            const dateStr = inv.createdAt.toISOString().split('T')[0];
            if (revenueMap[dateStr] !== undefined)
                revenueMap[dateStr] += inv.amount;
        });
        recentUsers.forEach((u) => {
            const dateStr = u.createdAt.toISOString().split('T')[0];
            if (growthMap[dateStr] !== undefined)
                growthMap[dateStr] += 1;
        });
        const revenueData = Object.keys(revenueMap).map((date) => ({
            date,
            revenue: revenueMap[date],
        }));
        const growthData = Object.keys(growthMap).map((date) => ({
            date,
            users: growthMap[date],
        }));
        const funnelStarted = await this.prisma.quizSession.count();
        const funnelCompleted = await this.prisma.quizSession.count({
            where: { status: 'COMPLETED' },
        });
        const funnelAbandoned = await this.prisma.quizSession.count({
            where: { status: 'ABANDONED' },
        });
        const funnelData = funnelStarted > 0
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
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map