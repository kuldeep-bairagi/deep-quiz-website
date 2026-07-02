"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResultsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let ResultsService = class ResultsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async submitResult(userId, submitResultDto) {
        const { topicId, answers, sessionId } = submitResultDto;
        const uniqueQuestionIds = new Set(answers.map((answer) => answer.questionId));
        if (uniqueQuestionIds.size !== answers.length) {
            throw new common_1.BadRequestException('Each question can only be answered once');
        }
        const totalQuestions = Math.max(submitResultDto.totalQuestions ?? answers.length, answers.length, 1);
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
                throw new common_1.BadRequestException('Quiz session is not available for submission');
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
            if (!option ||
                option.questionId !== answer.questionId ||
                option.question.topicId !== topicId ||
                !option.question.isActive ||
                option.question.status !== 'APPROVED') {
                throw new common_1.BadRequestException(`Invalid option selected for question ${answer.questionId}`);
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
            }
            else {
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
            await this.awardBadge(userId, 'FIRST_QUIZ', 'First Step', 'Completed your first quiz.', 'TROPHY');
        }
        if (percentageScore === 100) {
            await this.awardBadge(userId, 'PERFECT_SCORE', 'Perfectionist', 'Achieved a 100% score.', 'STAR');
        }
        return {
            ...session,
            correctAnswers: correctCount,
            xpGained: rawScore,
        };
    }
    async awardBadge(userId, badgeName, title, desc, icon) {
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
};
exports.ResultsService = ResultsService;
exports.ResultsService = ResultsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ResultsService);
//# sourceMappingURL=results.service.js.map