import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { SubmitResultDto } from '../presentation/dto/submit-result.dto';

@Injectable()
export class ResultsService {
  constructor(private prisma: PrismaService) {}

  async submitResult(userId: string, submitResultDto: SubmitResultDto) {
    const { topicId, answers, sessionId } = submitResultDto;
    const uniqueQuestionIds = new Set(answers.map((answer) => answer.questionId));

    if (uniqueQuestionIds.size !== answers.length) {
      throw new BadRequestException('Each question can only be answered once');
    }

    const totalQuestions = Math.max(
      submitResultDto.totalQuestions ?? answers.length,
      answers.length,
      1,
    );

    if (sessionId) {
      const existingSession = await this.prisma.quizSession.findFirst({
        where: {
          id: sessionId,
          userId,
          topicId,
          status: 'IN_PROGRESS',
        },
      });

      if (!existingSession) {
        throw new BadRequestException('Quiz session is not available for submission');
      }
    }

    let correctCount = 0;
    let rawScore = 0;

    for (const answer of answers) {
      const option = await this.prisma.option.findUnique({
        where: { id: answer.selectedOptionId },
        include: {
          question: {
            select: {
              topicId: true,
              isActive: true,
              status: true,
            },
          },
        },
      });

      if (
        !option ||
        option.questionId !== answer.questionId ||
        option.question.topicId !== topicId ||
        !option.question.isActive ||
        option.question.status !== 'APPROVED'
      ) {
        throw new BadRequestException(
          `Invalid option selected for question ${answer.questionId}`,
        );
      }

      if (option.isCorrect) {
        correctCount++;
        rawScore += 100;

        await this.prisma.wrongAnswer.deleteMany({
          where: {
            userId,
            questionId: answer.questionId,
          },
        });
      } else {
        rawScore -= 25;

        await this.prisma.wrongAnswer.create({
          data: {
            userId,
            questionId: answer.questionId,
            chosenOptionId: answer.selectedOptionId,
          },
        });
      }
    }

    rawScore = Math.max(0, rawScore);
    const percentageScore = Math.round((rawScore / (totalQuestions * 100)) * 100);

    const sessionData = {
      status: 'COMPLETED',
      score: percentageScore,
      totalQuestions,
      correctAnswers: correctCount,
      completedAt: new Date(),
      results: {
        create: {
          userId,
          score: percentageScore,
          totalQuestions,
          correctAnswers: correctCount,
        },
      },
    };

    const session = sessionId
      ? await this.prisma.quizSession.update({
          where: { id: sessionId },
          data: sessionData,
        })
      : await this.prisma.quizSession.create({
          data: {
            userId,
            topicId,
            ...sessionData,
          },
        });

    await this.prisma.profile.upsert({
      where: { userId },
      update: {
        totalScore: { increment: rawScore },
      },
      create: {
        userId,
        totalScore: rawScore,
      },
    });

    const userSessionCount = await this.prisma.quizSession.count({
      where: { userId, status: 'COMPLETED' },
    });

    if (userSessionCount === 1) {
      await this.awardBadge(
        userId,
        'FIRST_QUIZ',
        'First Step',
        'Completed your first quiz.',
        'TROPHY',
      );
    }

    if (percentageScore === 100) {
      await this.awardBadge(
        userId,
        'PERFECT_SCORE',
        'Perfectionist',
        'Achieved a 100% score.',
        'STAR',
      );
    }

    return {
      ...session,
      correctAnswers: correctCount,
      xpGained: rawScore,
    };
  }

  private async awardBadge(
    userId: string,
    badgeName: string,
    title: string,
    desc: string,
    icon: string,
  ) {
    const badge = await this.prisma.badge.upsert({
      where: { name: badgeName },
      update: {},
      create: {
        name: badgeName,
        description: desc,
        iconUrl: icon,
        criteria: title,
      },
    });

    const existing = await this.prisma.achievement.findFirst({
      where: { userId, badgeId: badge.id },
    });

    if (!existing) {
      await this.prisma.achievement.create({
        data: { userId, badgeId: badge.id },
      });
    }
  }
}
