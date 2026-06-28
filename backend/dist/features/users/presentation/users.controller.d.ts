import { UsersService } from '../application/users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(): {
        message: string;
    };
    findOne(id: string): Promise<{
        profile: {
            id: string;
            avatar: string | null;
            bio: string | null;
            totalScore: number;
            xp: number;
            level: number;
            coins: number;
            streakCount: number;
            lastLogin: Date | null;
            country: string | null;
            state: string | null;
            college: string | null;
            userId: string;
        } | null;
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
    } | null>;
    getAnalytics(id: string, req: any): Promise<{
        totalScore: number;
        xp: number;
        level: number;
        coins: number;
        streakCount: number;
        quizzesTaken: number;
        averageScore: number;
        achievements: {
            name: string;
            id: string;
            description: string;
            iconUrl: string;
            criteria: string;
        }[];
        subscription: string;
    }>;
    getAdvancedDashboard(id: string): Promise<{
        history: ({
            topic: {
                name: string;
                id: string;
                description: string | null;
                categoryId: string;
                slug: string;
            };
        } & {
            id: string;
            userId: string;
            score: number;
            status: string;
            topicId: string;
            startedAt: Date;
            completedAt: Date | null;
        })[];
        bookmarks: ({
            question: {
                topic: {
                    name: string;
                    id: string;
                    description: string | null;
                    categoryId: string;
                    slug: string;
                };
            } & {
                id: string;
                status: string;
                topicId: string;
                type: string;
                content: string;
                difficulty: number;
                aiGenerated: boolean;
                explanation: string | null;
                version: number;
                mediaUrl: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            questionId: string;
        })[];
        settings: {
            id: string;
            theme: string;
            emailNotifications: boolean;
            pushNotifications: boolean;
            userId: string;
        };
        notifications: {
            message: string;
            id: string;
            createdAt: Date;
            userId: string;
            type: string;
            read: boolean;
        }[];
        totalScore: number;
        xp: number;
        level: number;
        coins: number;
        streakCount: number;
        quizzesTaken: number;
        averageScore: number;
        achievements: {
            name: string;
            id: string;
            description: string;
            iconUrl: string;
            criteria: string;
        }[];
        subscription: string;
    }>;
    toggleBookmark(id: string, questionId: string): Promise<{
        bookmarked: boolean;
    }>;
}
