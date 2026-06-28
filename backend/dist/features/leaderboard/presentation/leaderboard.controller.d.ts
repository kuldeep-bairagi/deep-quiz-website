import { LeaderboardService, LeaderboardPeriod, LeaderboardScope } from '../application/leaderboard.service';
export declare class LeaderboardController {
    private readonly leaderboardService;
    constructor(leaderboardService: LeaderboardService);
    getAdvancedLeaderboard(req: any, period?: LeaderboardPeriod, scope?: LeaderboardScope, page?: string, limit?: string, search?: string): Promise<{
        data: any[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
