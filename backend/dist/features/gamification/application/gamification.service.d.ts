import { PrismaService } from '../../../prisma/prisma.service';
export declare class GamificationService {
    private prisma;
    constructor(prisma: PrismaService);
    grantXp(userId: string, xpAmount: number): Promise<{
        xpGained: number;
        newTotalXp: number;
        level: number;
        levelUp: boolean;
        coinsEarned: number;
        totalCoins: number;
    }>;
    processDailyLogin(userId: string): Promise<{
        streak: number;
        coinsAwarded: number;
        isStreakBroken: boolean | null;
    }>;
    spinWheel(userId: string): Promise<{
        reward: {
            type: string;
            value: number;
            label: string;
        };
        newBalance: number;
    }>;
    getBattlePass(userId: string): Promise<{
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
            startDate: Date;
            endDate: Date;
            isActive: boolean;
        };
        userProgression: {
            tier: number;
            isPremium: boolean;
            currentXp: number;
        };
    }>;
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
