import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { SubmitResultDto } from '../presentation/dto/submit-result.dto';

@Injectable()
export class ResultsService {
  constructor(private prisma: PrismaService) {}

  async submitResult(userId: string, submitResultDto: SubmitResultDto) {
    const { topicId, answers } = submitResultDto;
    
    let correctCount = 0;
    let rawScore = 0;
    const totalQuestions = answers.length || 1;

    for (const answer of answers) {
      const option = await this.prisma.option.findUnique({ where: { id: answer.selectedOptionId } });
      if (!option || option.questionId !== answer.questionId) {
        throw new BadRequestException(`Invalid option selected for question ${answer.questionId}`);
      }

      if (option.isCorrect) {
        correctCount++;
        rawScore += 100;
      } else {
        // Negative marking: Deduct 25 points for wrong answers
        rawScore -= 25;
        
        // Gamification/Review: Save to WrongAnswer table
        await this.prisma.wrongAnswer.create({
          data: {
            userId,
            questionId: answer.questionId,
            chosenOptionId: answer.selectedOptionId
          }
        });
      }
    }

    // Ensure rawScore doesn't drop below 0 total
    rawScore = Math.max(0, rawScore);
    const maxPossibleScore = answers.length * 100;
    const percentageScore = maxPossibleScore > 0 ? Math.round((rawScore / maxPossibleScore) * 100) : 0;

    const session = await this.prisma.quizSession.create({
      data: {
        userId,
        topicId,
        status: 'COMPLETED',
        score: percentageScore,
        completedAt: new Date(),
        results: {
          create: {
            userId,
            score: percentageScore,
            totalQuestions: answers.length,
            correctAnswers: correctCount
          }
        }
      }
    });

    // Update user profile total score using raw points
    await this.prisma.profile.upsert({
      where: { userId },
      update: {
        totalScore: { increment: rawScore }
      },
      create: {
        userId,
        totalScore: rawScore
      }
    });

    // Gamification: Award Badges
    const userSessionCount = await this.prisma.quizSession.count({ where: { userId } });
    
    // Check "First Quiz"
    if (userSessionCount === 1) {
      await this.awardBadge(userId, 'FIRST_QUIZ', 'First Step', 'Completed your first quiz!', '🏆');
    }

    // Check "Perfect Score"
    if (percentageScore === 100) {
      await this.awardBadge(userId, 'PERFECT_SCORE', 'Perfectionist', 'Achieved a 100% score!', '⭐');
    }

    return session;
  }

  private async awardBadge(userId: string, badgeName: string, title: string, desc: string, icon: string) {
    // Upsert the badge definition
    const badge = await this.prisma.badge.upsert({
      where: { name: badgeName },
      update: {},
      create: {
        name: badgeName,
        description: desc,
        iconUrl: icon,
        criteria: title,
      }
    });

    // Check if user already has it
    const existing = await this.prisma.achievement.findFirst({
      where: { userId, badgeId: badge.id }
    });

    if (!existing) {
      await this.prisma.achievement.create({
        data: { userId, badgeId: badge.id }
      });
    }
  }
}
