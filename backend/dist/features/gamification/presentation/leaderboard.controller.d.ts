import { GamificationService } from '../application/gamification.service';
export declare class LeaderboardController {
    private readonly gamificationService;
    constructor(gamificationService: GamificationService);
    getGlobalLeaderboard(): Promise<({
        user: {
            email: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        avatar: string | null;
        bio: string | null;
        totalScore: number;
        xp: number;
        level: number;
        coins: number;
        streakCount: number;
        lastLogin: Date | null;
        country: string | null;
        state: string | null;
        college: string | null;
        userId: string;
    })[]>;
}
