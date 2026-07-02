import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class SocialService {
  constructor(private prisma: PrismaService) {}

  // --- MESSAGING ---
  async sendMessage(
    senderId: string,
    content: string,
    receiverId?: string,
    groupId?: string,
  ) {
    if (!receiverId && !groupId)
      throw new BadRequestException('Must specify receiver or group');

    return this.prisma.message.create({
      data: { senderId, receiverId, groupId, content },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async getMessages(userId: string, otherUserId?: string, groupId?: string) {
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

  // --- CHALLENGES ---
  async sendChallenge(
    challengerId: string,
    challengedId: string,
    topicId: string,
    wager: number,
  ) {
    return this.prisma.challenge.create({
      data: { challengerId, challengedId, topicId, wager },
    });
  }

  async getMyChallenges(userId: string) {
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

  async updateChallengeStatus(
    userId: string,
    challengeId: string,
    status: string,
  ) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) throw new BadRequestException('Not found');
    if (challenge.challengedId !== userId && status !== 'COMPLETED') {
      throw new BadRequestException('Unauthorized to update this challenge');
    }

    return this.prisma.challenge.update({
      where: { id: challengeId },
      data: { status },
    });
  }
}
