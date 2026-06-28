import { SocialService } from '../application/social.service';
export declare class SocialController {
    private readonly socialService;
    constructor(socialService: SocialService);
    sendMessage(req: any, body: {
        content: string;
        receiverId?: string;
        groupId?: string;
    }): Promise<{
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
    getMessages(req: any, otherUserId?: string, groupId?: string): Promise<({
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
    sendChallenge(req: any, body: {
        challengedId: string;
        topicId: string;
        wager: number;
    }): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        topicId: string;
        wager: number;
        challengerId: string;
        challengedId: string;
    }>;
    getMyChallenges(req: any): Promise<({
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
    updateChallengeStatus(req: any, id: string, status: string): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        topicId: string;
        wager: number;
        challengerId: string;
        challengedId: string;
    }>;
}
