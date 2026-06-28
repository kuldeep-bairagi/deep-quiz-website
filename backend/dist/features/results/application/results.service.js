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
        const { topicId, answers } = submitResultDto;
        let correctCount = 0;
        let rawScore = 0;
        const totalQuestions = answers.length || 1;
        for (const answer of answers) {
            const option = await this.prisma.option.findUnique({ where: { id: answer.selectedOptionId } });
            if (!option || option.questionId !== answer.questionId) {
                throw new common_1.BadRequestException(`Invalid option selected for question ${answer.questionId}`);
            }
            if (option.isCorrect) {
                correctCount++;
                rawScore += 100;
            }
            else {
                rawScore -= 25;
                await this.prisma.wrongAnswer.create({
                    data: {
                        userId,
                        questionId: answer.questionId,
                        chosenOptionId: answer.selectedOptionId
                    }
                });
            }
        }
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
        const userSessionCount = await this.prisma.quizSession.count({ where: { userId } });
        if (userSessionCount === 1) {
            await this.awardBadge(userId, 'FIRST_QUIZ', 'First Step', 'Completed your first quiz!', '🏆');
        }
        if (percentageScore === 100) {
            await this.awardBadge(userId, 'PERFECT_SCORE', 'Perfectionist', 'Achieved a 100% score!', '⭐');
        }
        return session;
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
            }
        });
        const existing = await this.prisma.achievement.findFirst({
            where: { userId, badgeId: badge.id }
        });
        if (!existing) {
            await this.prisma.achievement.create({
                data: { userId, badgeId: badge.id }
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