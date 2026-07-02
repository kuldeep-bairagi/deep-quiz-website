import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async createUser(
    email: string,
    passwordPlain: string,
    firstName: string,
    lastName: string,
  ): Promise<User> {
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(passwordPlain, saltRounds);

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        profile: {
          create: {},
        },
        settings: {
          create: {},
        },
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        profile: true,
      },
    });
    return user;
  }

  async update(id: string, dto: any) {
    const userUpdates: any = {};
    const settingsUpdates: any = {};

    if (dto.firstName) userUpdates.firstName = dto.firstName;
    if (dto.lastName) userUpdates.lastName = dto.lastName;

    if (dto.emailNotifications !== undefined)
      settingsUpdates.emailNotifications = dto.emailNotifications;
    if (dto.theme !== undefined) settingsUpdates.theme = dto.theme;

    if (Object.keys(userUpdates).length > 0) {
      await this.prisma.user.update({
        where: { id },
        data: userUpdates,
      });
    }

    if (Object.keys(settingsUpdates).length > 0) {
      await this.prisma.setting.upsert({
        where: { userId: id },
        update: settingsUpdates,
        create: { userId: id, ...settingsUpdates },
      });
    }

    return this.findOne(id);
  }

  async getAnalytics(id: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId: id },
    });
    const stats = await this.prisma.result.aggregate({
      where: { userId: id },
      _count: { id: true },
      _avg: { score: true },
    });
    const achievements = await this.prisma.achievement.findMany({
      where: { userId: id },
      include: { badge: true },
    });
    const sub = await this.prisma.subscription.findUnique({
      where: { userId: id },
    });

    return {
      totalScore: profile?.totalScore || 0,
      xp: profile?.xp || 0,
      level: profile?.level || 1,
      coins: profile?.coins || 0,
      streakCount: profile?.streakCount || 0,
      quizzesTaken: stats._count.id || 0,
      averageScore: stats._avg.score || 0,
      achievements: achievements.map((a) => a.badge),
      subscription: sub?.plan || 'FREE',
    };
  }

  async getAdvancedDashboard(id: string) {
    const [analytics, history, bookmarks, settings, notifications] =
      await Promise.all([
        this.getAnalytics(id),
        this.prisma.quizSession.findMany({
          where: { userId: id, status: 'COMPLETED' },
          include: { topic: true },
          orderBy: { completedAt: 'desc' },
          take: 10,
        }),
        this.prisma.bookmark.findMany({
          where: { userId: id },
          include: { question: { include: { topic: true } } },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.setting.upsert({
          where: { userId: id },
          update: {},
          create: { userId: id },
        }),
        this.prisma.notification.findMany({
          where: { userId: id },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
      ]);

    return {
      ...analytics,
      history,
      bookmarks,
      settings,
      notifications,
    };
  }

  async toggleBookmark(userId: string, questionId: string) {
    const existing = await this.prisma.bookmark.findFirst({
      where: { userId, questionId },
    });

    if (existing) {
      await this.prisma.bookmark.delete({ where: { id: existing.id } });
      return { bookmarked: false };
    } else {
      await this.prisma.bookmark.create({
        data: { userId, questionId },
      });
      return { bookmarked: true };
    }
  }
}
