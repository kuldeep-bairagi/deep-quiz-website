import { PrismaService } from '../../../prisma/prisma.service';
export declare class SocialService {
    private prisma;
    constructor(prisma: PrismaService);
    sendMessage(senderId: string, content: string, receiverId?: string, groupId?: string): Promise<{
        sender: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        groupId: string | null;
        readAt: Date | null;
        senderId: string;
        receiverId: string | null;
    }>;
    getMessages(userId: string, otherUserId?: string, groupId?: string): Promise<({
        sender: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        groupId: string | null;
        readAt: Date | null;
        senderId: string;
        receiverId: string | null;
    })[]>;
    sendChallenge(challengerId: string, challengedId: string, topicId: string, wager: number): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        topicId: string;
        wager: number;
        challengerId: string;
        challengedId: string;
    }>;
    getMyChallenges(userId: string): Promise<({
        challenger: {
            id: string;
            firstName: string;
            lastName: string;
        };
        challenged: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        status: string;
        topicId: string;
        wager: number;
        challengerId: string;
        challengedId: string;
    })[]>;
    updateChallengeStatus(userId: string, challengeId: string, status: string): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        topicId: string;
        wager: number;
        challengerId: string;
        challengedId: string;
    }>;
}
