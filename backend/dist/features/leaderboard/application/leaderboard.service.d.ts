import { PrismaService } from '../../../prisma/prisma.service';
export declare enum LeaderboardPeriod {
    ALL_TIME = "ALL_TIME",
    WEEKLY = "WEEKLY",
    MONTHLY = "MONTHLY"
}
export declare enum LeaderboardScope {
    GLOBAL = "GLOBAL",
    FRIENDS = "FRIENDS",
    COUNTRY = "COUNTRY",
    STATE = "STATE",
    COLLEGE = "COLLEGE"
}
export interface GetLeaderboardDto {
    period: LeaderboardPeriod;
    scope: LeaderboardScope;
    page: number;
    limit: number;
    search?: string;
}
export declare class LeaderboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getAdvancedLeaderboard(userId: string, dto: GetLeaderboardDto): Promise<{
        data: any[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
