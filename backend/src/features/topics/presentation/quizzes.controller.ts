import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Post,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { ResultsService } from '../../results/application/results.service';
import { SubmitResultDto } from '../../results/presentation/dto/submit-result.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class QuizzesController {
  constructor(
    private prisma: PrismaService,
    private resultsService: ResultsService,
  ) {}

  @Get('quizzes')
  async getQuizzes(
    @Query('categoryId') categoryId?: string,
    @Query('difficulty') difficulty?: string,
    @Query('search') search?: string,
  ) {
    const whereClause: any = { isActive: true };
    if (categoryId) {
      whereClause.categoryId = categoryId;
    }
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const topics = await this.prisma.topic.findMany({
      where: whereClause,
      include: {
        category: true,
        questions: {
          where: { status: 'APPROVED', isActive: true },
          select: {
            difficulty: true,
          },
        },
        quizSessions: {
          select: {
            id: true,
          },
          where: { status: 'COMPLETED' },
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    const quizzes = topics.map((t) => {
      const avgDiff = t.questions.length > 0
        ? Math.round(t.questions.reduce((sum, q) => sum + q.difficulty, 0) / t.questions.length)
        : 1;

      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        description: t.description,
        categoryId: t.categoryId,
        categoryName: t.category.name,
        questionCount: t.questions.length,
        playCount: t.quizSessions.length,
        difficulty: avgDiff,
      };
    });

    if (difficulty) {
      const diffNum = parseInt(difficulty);
      return quizzes.filter((q) => q.difficulty === diffNum);
    }

    return quizzes;
  }

  @Get('quiz/:id')
  async getQuiz(
    @Param('id') id: string, 
    @Req() req: any,
    @Query('mode') mode?: string
  ) {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
      include: {
        category: true,
        questions: {
          where: { status: 'APPROVED', isActive: true },
          include: {
            options: {
              orderBy: { sortOrder: 'asc' },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!topic || !topic.isActive) {
      throw new NotFoundException('Quiz not found');
    }

    const completedSession = await this.prisma.quizSession.findFirst({
      where: { userId: req.user.id, topicId: id, status: 'COMPLETED' },
    });
    const revealAnswers = !!completedSession;

    const wrongAnswers = await this.prisma.wrongAnswer.findMany({
      where: { userId: req.user.id },
      select: { questionId: true },
    });
    const wrongQuestionIds = new Set(wrongAnswers.map(wa => wa.questionId));

    let questionsList = topic.questions;
    if (mode === 'review') {
      questionsList = questionsList.filter(q => wrongQuestionIds.has(q.id));
    }

    const avgDiff = topic.questions.length > 0
      ? Math.round(topic.questions.reduce((sum, q) => sum + q.difficulty, 0) / topic.questions.length)
      : 1;

    return {
      id: topic.id,
      name: mode === 'review' ? `Review: ${topic.name}` : topic.name,
      slug: topic.slug,
      description: mode === 'review' ? 'Practice your missed concepts' : topic.description,
      categoryName: topic.category.name,
      difficulty: avgDiff,
      estimatedMinutes: topic.estimatedMinutes,
      timeLimit: Math.max(questionsList.length, 1) * 60,
      questions: questionsList.map((q) => ({
        id: q.id,
        content: q.content,
        difficulty: q.difficulty,
        isSpacedRepetition: wrongQuestionIds.has(q.id),
        explanation: revealAnswers ? q.explanation : undefined,
        options: q.options.map((o) => ({
          id: o.id,
          content: o.content,
          ...(revealAnswers ? { isCorrect: o.isCorrect } : {}),
        })),
      })),
    };
  }

  @Get('quiz-review-topic')
  async getReviewTopic(@Req() req: any) {
    const wrongAnswers = await this.prisma.wrongAnswer.findMany({
      where: { userId: req.user.id },
      include: {
        question: {
          select: { topicId: true }
        }
      }
    });
    
    if (wrongAnswers.length === 0) {
      throw new NotFoundException('No mistakes to review! Great job.');
    }

    // Find topic with most wrong answers
    const topicCounts = new Map<string, number>();
    for (const wa of wrongAnswers) {
      const tId = wa.question.topicId;
      topicCounts.set(tId, (topicCounts.get(tId) || 0) + 1);
    }
    
    let maxTopic = '';
    let maxCount = 0;
    for (const [tId, count] of topicCounts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        maxTopic = tId;
      }
    }

    return { topicId: maxTopic };
  }

  @Post('quiz/start')
  async startQuiz(
    @Req() req: any,
    @Body('topicId') topicId: string,
    @Body('mode') mode?: string,
  ) {
    const topic = await this.prisma.topic.findUnique({
      where: { id: topicId },
      include: {
        _count: {
          select: {
            questions: {
              where: { status: 'APPROVED', isActive: true },
            },
          },
        },
      },
    });

    if (!topic || !topic.isActive) {
      throw new NotFoundException('Quiz not found');
    }

    if (topic._count.questions === 0) {
      throw new NotFoundException('Quiz has no approved questions yet');
    }

    const session = await this.prisma.quizSession.create({
      data: {
        userId: req.user.id,
        topicId,
        mode: mode === 'exam' ? 'EXAM' : 'INSTANT',
        totalQuestions: topic._count.questions,
        status: 'IN_PROGRESS',
      },
    });
    return session;
  }

  @Post('quiz/submit')
  async submitQuiz(@Req() req: any, @Body() submitResultDto: SubmitResultDto) {
    return this.resultsService.submitResult(req.user.id, submitResultDto);
  }

  @Get('leaderboard')
  async getLeaderboard(@Query('topicId') topicId: string) {
    const results = await this.prisma.quizSession.findMany({
      where: { topicId, status: 'COMPLETED' },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        score: 'desc',
      },
      take: 10,
    });

    return results.map((r, idx) => ({
      rank: idx + 1,
      name: `${r.user.firstName} ${r.user.lastName}`,
      score: r.score,
      completedAt: r.completedAt,
    }));
  }

  @Get('progress')
  async getProgress(@Req() req: any) {
    const userId = req.user.id;
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    const sessions = await this.prisma.quizSession.findMany({
      where: { userId, status: 'COMPLETED' },
      orderBy: { completedAt: 'desc' },
      include: {
        topic: true,
      },
    });

    const totalXP = profile?.xp || 0;
    const totalCoins = profile?.coins || 0;
    const completedCount = sessions.length;
    const avgScore = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length)
      : 0;

    const recentActivity = sessions.slice(0, 5).map((s) => ({
      quizName: s.topic.name,
      score: s.score,
      completedAt: s.completedAt,
    }));

    return {
      totalXP,
      totalCoins,
      completedCount,
      avgScore,
      recentActivity,
    };
  }
}
