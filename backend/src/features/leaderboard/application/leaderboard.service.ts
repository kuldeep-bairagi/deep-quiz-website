import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export enum LeaderboardPeriod {
  ALL_TIME = 'ALL_TIME',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
}

export enum LeaderboardScope {
  GLOBAL = 'GLOBAL',
  FRIENDS = 'FRIENDS',
  COUNTRY = 'COUNTRY',
  STATE = 'STATE',
  COLLEGE = 'COLLEGE',
}

export interface GetLeaderboardDto {
  period: LeaderboardPeriod;
  scope: LeaderboardScope;
  page: number;
  limit: number;
  search?: string;
}

@Injectable()
export class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  async getAdvancedLeaderboard(userId: string, dto: GetLeaderboardDto) {
    const { period, scope, page = 1, limit = 20, search } = dto;
    const skip = (page - 1) * limit;

    // 1. Get Current User Profile for geographic filters or friends
    let userProfile = await this.prisma.profile.findUnique({
      where: { userId },
      include: {
        user: {
          include: {
            sentFriendships: { where: { status: 'ACCEPTED' } },
            receivedFriendships: { where: { status: 'ACCEPTED' } },
          },
        },
      },
    });

    if (!userProfile) {
      await this.prisma.profile.create({
        data: { userId },
      });
      userProfile = await this.prisma.profile.findUnique({
        where: { userId },
        include: {
          user: {
            include: {
              sentFriendships: { where: { status: 'ACCEPTED' } },
              receivedFriendships: { where: { status: 'ACCEPTED' } },
            },
          },
        },
      });
    }

    if (!userProfile) throw new BadRequestException('User profile not found');

    const baseFilter: any = {};

    // Apply Scope Filter
    if (scope === LeaderboardScope.COUNTRY) {
      if (!userProfile.country)
        throw new BadRequestException('Set your country in settings first');
      baseFilter.country = userProfile.country;
    } else if (scope === LeaderboardScope.STATE) {
      if (!userProfile.state)
        throw new BadRequestException('Set your state in settings first');
      baseFilter.state = userProfile.state;
    } else if (scope === LeaderboardScope.COLLEGE) {
      if (!userProfile.college)
        throw new BadRequestException('Set your college in settings first');
      baseFilter.college = userProfile.college;
    } else if (scope === LeaderboardScope.FRIENDS) {
      const friendIds = [
        ...userProfile.user.sentFriendships.map((f) => f.addresseeId),
        ...userProfile.user.receivedFriendships.map((f) => f.requesterId),
        userId, // Include self in friends leaderboard
      ];
      baseFilter.userId = { in: friendIds };
    }

    // Apply Search Filter
    let userFilter: any = {};
    if (search) {
      userFilter = {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    // Combine filters
    const finalProfileWhere = {
      ...baseFilter,
      ...(search ? { user: userFilter } : {}),
    };

    // 2. Fetch Data Based on Period
    let results: any[] = [];
    let total = 0;

    if (period === LeaderboardPeriod.ALL_TIME) {
      // Query profiles directly ordered by totalScore
      const [profiles, count] = await Promise.all([
        this.prisma.profile.findMany({
          where: finalProfileWhere,
          orderBy: { totalScore: 'desc' },
          skip,
          take: limit,
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        }),
        this.prisma.profile.count({ where: finalProfileWhere }),
      ]);

      results = profiles.map((p) => ({
        userId: p.userId,
        score: p.totalScore,
        level: p.level,
        country: p.country,
        college: p.college,
        user: p.user,
      }));
      total = count;
    } else {
      // WEEKLY or MONTHLY - Dynamic Aggregation
      const now = new Date();
      const startDate = new Date();

      if (period === LeaderboardPeriod.WEEKLY) {
        const day = startDate.getDay();
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday
        startDate.setDate(diff);
        startDate.setHours(0, 0, 0, 0);
      } else {
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
      }

      // We need to group Results by userId for the period
      // And then join with Profile to apply filters. Prisma groupBy doesn't support relation filtering well,
      // so we will query Results first, or vice-versa depending on constraints.
      // Easiest robust way for a moderate DB: fetch matching Profile IDs, then aggregate their results.

      const matchingProfiles = await this.prisma.profile.findMany({
        where: finalProfileWhere,
        select: {
          userId: true,
          level: true,
          country: true,
          college: true,
          user: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      const userIds = matchingProfiles.map((p) => p.userId);

      // FIX: Prisma groupBy doesn't allow `where` filtering on relations (session.createdAt).
      // Since Result doesn't have createdAt, we query QuizSessions instead.
      const sessionAgg = await this.prisma.quizSession.groupBy({
        by: ['userId'],
        where: {
          userId: { in: userIds },
          startedAt: { gte: startDate },
          status: 'COMPLETED',
        },
        _sum: { score: true },
      });

      const unsortedResults = sessionAgg.map((agg) => {
        const p = matchingProfiles.find((x) => x.userId === agg.userId);
        return {
          userId: agg.userId,
          score: agg._sum.score || 0,
          level: p?.level,
          country: p?.country,
          college: p?.college,
          user: p?.user,
        };
      });

      unsortedResults.sort((a, b) => b.score - a.score);
      total = unsortedResults.length;
      results = unsortedResults.slice(skip, skip + limit);
    }

    return {
      data: results,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
