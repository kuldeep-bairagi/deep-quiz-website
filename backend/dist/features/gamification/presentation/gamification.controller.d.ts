import { GamificationService } from '../application/gamification.service';
export declare class GamificationController {
    private readonly gamificationService;
    constructor(gamificationService: GamificationService);
    grantXp(req: any, amount: number): Promise<{
        xpGained: number;
        newTotalXp: number;
        level: number;
        levelUp: boolean;
        coinsEarned: number;
        totalCoins: number;
    }>;
    processStreak(req: any): Promise<{
        streak: number;
        coinsAwarded: number;
        isStreakBroken: boolean | null;
    }>;
    spinWheel(req: any): Promise<{
        reward: {
            type: string;
            value: number;
            label: string;
        };
        newBalance: number;
    }>;
    getBattlePass(req: any): Promise<{
        season: {
            tiers: {
                id: string;
                level: number;
                xpRequired: number;
                freeRewardType: string | null;
                freeRewardVal: string | null;
                premiumRewardType: string | null;
                premiumRewardVal: string | null;
                seasonId: string;
            }[];
        } & {
            name: string;
            id: string;
            description: string | null;
            isActive: boolean;
            startDate: Date;
            endDate: Date;
        };
        userProgression: {
            tier: number;
            isPremium: boolean;
            currentXp: number;
        };
    }>;
}
