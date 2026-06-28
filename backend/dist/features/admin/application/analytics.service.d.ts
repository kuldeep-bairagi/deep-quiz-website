import { PrismaService } from '../../../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getKPIs(): Promise<{
        totalRevenue: number;
        totalUsers: number;
        completionRate: number;
        mrr: number;
    }>;
    getCharts(): Promise<{
        revenueData: {
            date: string;
            revenue: number;
        }[];
        growthData: {
            date: string;
            users: number;
        }[];
        funnelData: {
            name: string;
            value: number;
        }[];
    }>;
}
