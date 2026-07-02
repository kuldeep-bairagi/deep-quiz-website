import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  // 1. Grant XP and handle Leveling Up
  async grantXp(userId: string, xpAmount: number) {
    const cleanXpAmount = typeof xpAmount === 'number' && !isNaN(xpAmount) ? xpAmount : 0;
    let profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) {
      profile = await this.prisma.profile.create({ data: { userId } });
    }

    const newXp = profile.xp + cleanXpAmount;

    // Simple level formula: Level = floor(sqrt(XP / 100)) + 1
    // Level 1: 0-399 XP
    // Level 2: 400-899 XP
    const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;

    let coinsRewarded = 0;
    if (newLevel > profile.level) {
      // Reward 500 coins per level up
      coinsRewarded = (newLevel - profile.level) * 500;
    }

    const updatedProfile = await this.prisma.profile.update({
      where: { userId },
      data: {
        xp: newXp,
        level: newLevel,
        coins: { increment: coinsRewarded + Math.floor(xpAmount / 2) }, // passive coin income from xp
      },
    });

    return {
      xpGained: xpAmount,
      newTotalXp: updatedProfile.xp,
      level: updatedProfile.level,
      levelUp: newLevel > profile.level,
      coinsEarned: coinsRewarded + Math.floor(xpAmount / 2),
      totalCoins: updatedProfile.coins,
    };
  }

  // 2. Daily Streak
  async processDailyLogin(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    const now = new Date();
    const lastLogin = profile.lastLogin ? new Date(profile.lastLogin) : null;

    let newStreak = profile.streakCount;
    let coinsAwarded = 0;

    if (!lastLogin) {
      newStreak = 1;
      coinsAwarded = 50; // First login bonus
    } else {
      const diffTime = Math.abs(now.getTime() - lastLogin.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        newStreak += 1;
        coinsAwarded = Math.min(50 + newStreak * 10, 300); // Caps at 300 coins/day
      } else if (diffDays > 1) {
        newStreak = 1; // Streak broken
        coinsAwarded = 50;
      }
    }

    if (
      coinsAwarded > 0 ||
      !lastLogin ||
      (lastLogin && now.getDate() !== lastLogin.getDate())
    ) {
      await this.prisma.profile.update({
        where: { userId },
        data: {
          streakCount: newStreak,
          lastLogin: now,
          coins: { increment: coinsAwarded },
        },
      });
    }

    return {
      streak: newStreak,
      coinsAwarded,
      isStreakBroken:
        lastLogin &&
        newStreak === 1 &&
        Math.floor(
          Math.abs(now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24),
        ) > 1,
    };
  }

  // 3. Spin Wheel
  async spinWheel(userId: string) {
    const SPIN_COST = 100;
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    if (profile.coins < SPIN_COST) {
      throw new BadRequestException(
        `Not enough coins. Need ${SPIN_COST} coins to spin.`,
      );
    }

    // Deduct coins
    await this.prisma.profile.update({
      where: { userId },
      data: { coins: { decrement: SPIN_COST } },
    });

    // Determine reward
    const rand = Math.random();
    let reward = null;
    let coinsWon = 0;

    if (rand < 0.05) {
      // 5% chance: Jackpot
      coinsWon = 1000;
      reward = { type: 'COINS', value: 1000, label: '1000 Coins! Jackpot!' };
    } else if (rand < 0.2) {
      // 15% chance: Rare
      coinsWon = 300;
      reward = { type: 'COINS', value: 300, label: '300 Coins' };
    } else if (rand < 0.5) {
      // 30% chance: Uncommon
      coinsWon = 150;
      reward = { type: 'COINS', value: 150, label: '150 Coins' };
    } else if (rand < 0.8) {
      // 30% chance: Common (break even)
      coinsWon = 100;
      reward = { type: 'COINS', value: 100, label: '100 Coins' };
    } else {
      // 20% chance: Bad luck
      coinsWon = 10;
      reward = { type: 'COINS', value: 10, label: '10 Coins (Ouch)' };
    }

    // Award
    const updated = await this.prisma.profile.update({
      where: { userId },
      data: { coins: { increment: coinsWon } },
    });

    return {
      reward,
      newBalance: updated.coins,
    };
  }

  // 4. Battle Pass
  async getBattlePass(userId: string) {
    // For demo, we just fetch or create a mock active season
    let activeSeason = await this.prisma.season.findFirst({
      where: { isActive: true },
      include: { tiers: { orderBy: { level: 'asc' } } },
    });

    if (!activeSeason) {
      activeSeason = await this.prisma.season.create({
        data: {
          name: 'Season 1: The Awakening',
          startDate: new Date(),
          endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
          isActive: true,
          tiers: {
            create: [
              {
                level: 1,
                xpRequired: 0,
                freeRewardType: 'COINS',
                freeRewardVal: '100',
                premiumRewardType: 'COINS',
                premiumRewardVal: '500',
              },
              {
                level: 2,
                xpRequired: 500,
                freeRewardType: 'COINS',
                freeRewardVal: '150',
                premiumRewardType: 'BADGE',
                premiumRewardVal: 'Pro Scholar',
              },
              {
                level: 3,
                xpRequired: 1200,
                freeRewardType: 'COINS',
                freeRewardVal: '200',
                premiumRewardType: 'COINS',
                premiumRewardVal: '1000',
              },
              {
                level: 4,
                xpRequired: 2500,
                freeRewardType: 'BADGE',
                freeRewardVal: 'Dedicated',
                premiumRewardType: 'BADGE',
                premiumRewardVal: 'Master Scholar',
              },
            ],
          },
        },
        include: { tiers: true },
      });
    }

    let userSeason = await this.prisma.userSeason.findUnique({
      where: { userId_seasonId: { userId, seasonId: activeSeason.id } },
    });

    if (!userSeason) {
      const sub = await this.prisma.subscription.findUnique({
        where: { userId },
      });
      const isPremium = sub?.plan === 'PRO' && sub?.status === 'ACTIVE';

      userSeason = await this.prisma.userSeason.create({
        data: { userId, seasonId: activeSeason.id, isPremium },
      });
    }

    const profile = await this.prisma.profile.findUnique({ where: { userId } });

    return {
      season: activeSeason,
      userProgression: {
        tier: userSeason.currentTier,
        isPremium: userSeason.isPremium,
        currentXp: profile?.xp || 0,
      },
    };
  }

  // 5. Leaderboard
  async getGlobalLeaderboard() {
    return this.prisma.profile.findMany({
      orderBy: { totalScore: 'desc' },
      take: 10,
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    });
  }
}
