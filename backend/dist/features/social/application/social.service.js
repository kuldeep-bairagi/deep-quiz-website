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
exports.SocialService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let SocialService = class SocialService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async sendMessage(senderId, content, receiverId, groupId) {
        if (!receiverId && !groupId)
            throw new common_1.BadRequestException('Must specify receiver or group');
        return this.prisma.message.create({
            data: { senderId, receiverId, groupId, content },
            include: {
                sender: { select: { id: true, firstName: true, lastName: true } },
            },
        });
    }
    async getMessages(userId, otherUserId, groupId) {
        if (groupId) {
            return this.prisma.message.findMany({
                where: { groupId },
                orderBy: { createdAt: 'asc' },
                include: {
                    sender: { select: { id: true, firstName: true, lastName: true } },
                },
            });
        }
        if (otherUserId) {
            return this.prisma.message.findMany({
                where: {
                    OR: [
                        { senderId: userId, receiverId: otherUserId },
                        { senderId: otherUserId, receiverId: userId },
                    ],
                },
                orderBy: { createdAt: 'asc' },
                include: {
                    sender: { select: { id: true, firstName: true, lastName: true } },
                },
            });
        }
        return [];
    }
    async sendChallenge(challengerId, challengedId, topicId, wager) {
        return this.prisma.challenge.create({
            data: { challengerId, challengedId, topicId, wager },
        });
    }
    async getMyChallenges(userId) {
        return this.prisma.challenge.findMany({
            where: {
                OR: [{ challengerId: userId }, { challengedId: userId }],
            },
            include: {
                challenger: { select: { id: true, firstName: true, lastName: true } },
                challenged: { select: { id: true, firstName: true, lastName: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateChallengeStatus(userId, challengeId, status) {
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
        });
        if (!challenge)
            throw new common_1.BadRequestException('Not found');
        if (challenge.challengedId !== userId && status !== 'COMPLETED') {
            throw new common_1.BadRequestException('Unauthorized to update this challenge');
        }
        return this.prisma.challenge.update({
            where: { id: challengeId },
            data: { status },
        });
    }
};
exports.SocialService = SocialService;
exports.SocialService = SocialService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SocialService);
//# sourceMappingURL=social.service.js.map