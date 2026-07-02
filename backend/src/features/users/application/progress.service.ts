import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverallStats(userId: string) {
    const sessions = await this.prisma.quizSession.findMany({
      where: { userId, status: 'COMPLETED' },
      select: { score: true, totalQuestions: true, correctAnswers: true },
    });

    const totalQuizzes = sessions.length;
    let totalScore = 0;
    let totalQuestions = 0;
    let correctAnswers = 0;

    for (const session of sessions) {
      totalScore += session.score;
      totalQuestions += session.totalQuestions;
      correctAnswers += session.correctAnswers;
    }

    const averageAccuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    const averageScore = totalQuizzes > 0 ? totalScore / totalQuizzes : 0;

    return {
      totalQuizzes,
      totalQuestions,
      correctAnswers,
      averageAccuracy: Math.round(averageAccuracy),
      averageScore: Math.round(averageScore),
    };
  }

  async getCategoryProgress(userId: string) {
    const sessions = await this.prisma.quizSession.findMany({
      where: { userId, status: 'COMPLETED' },
      include: {
        topic: {
          include: {
            category: true,
          },
        },
      },
    });

    const categoryMap = new Map<string, { categoryName: string; totalQuestions: number; correctAnswers: number; quizzesTaken: number }>();

    for (const session of sessions) {
      if (!session.topic || !session.topic.category) continue;
      
      const catId = session.topic.category.id;
      const catName = session.topic.category.name;

      if (!categoryMap.has(catId)) {
        categoryMap.set(catId, { categoryName: catName, totalQuestions: 0, correctAnswers: 0, quizzesTaken: 0 });
      }

      const stat = categoryMap.get(catId)!;
      stat.totalQuestions += session.totalQuestions;
      stat.correctAnswers += session.correctAnswers;
      stat.quizzesTaken += 1;
    }

    const result = Array.from(categoryMap.values()).map(stat => ({
      categoryName: stat.categoryName,
      accuracy: stat.totalQuestions > 0 ? Math.round((stat.correctAnswers / stat.totalQuestions) * 100) : 0,
      quizzesTaken: stat.quizzesTaken,
    }));

    // Sort by most quizzes taken
    return result.sort((a, b) => b.quizzesTaken - a.quizzesTaken);
  }

  async getActivityHistory(userId: string) {
    // Get last 14 days of activity
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const pastDate = new Date();
    pastDate.setDate(today.getDate() - 13);
    pastDate.setHours(0, 0, 0, 0);

    const sessions = await this.prisma.quizSession.findMany({
      where: { 
        userId, 
        status: 'COMPLETED',
        completedAt: { gte: pastDate, lte: today }
      },
      select: { completedAt: true },
    });

    // Initialize the last 14 days array
    const daysMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      daysMap.set(dateStr, 0);
    }

    for (const session of sessions) {
      if (session.completedAt) {
        const dateStr = session.completedAt.toISOString().split('T')[0];
        if (daysMap.has(dateStr)) {
          daysMap.set(dateStr, daysMap.get(dateStr)! + 1);
        }
      }
    }

    return Array.from(daysMap.entries()).map(([date, count]) => ({
      date,
      count,
    }));
  }
}
