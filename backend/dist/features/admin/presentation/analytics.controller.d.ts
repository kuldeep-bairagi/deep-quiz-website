import { AnalyticsService } from '../application/analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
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
