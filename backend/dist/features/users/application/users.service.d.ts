import { PrismaService } from '../../../prisma/prisma.service';
import { User } from '@prisma/client';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findByEmail(email: string): Promise<User | null>;
    createUser(email: string, passwordPlain: string, firstName: string, lastName: string): Promise<User>;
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
    update(id: string, dto: any): Promise<{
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
    getAnalytics(id: string): Promise<{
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
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                categoryId: string;
                slug: string;
                isActive: boolean;
                sortOrder: number;
                estimatedMinutes: number;
            };
        } & {
            id: string;
            userId: string;
            score: number;
            status: string;
            totalQuestions: number;
            correctAnswers: number;
            topicId: string;
            mode: string;
            startedAt: Date;
            completedAt: Date | null;
        })[];
        bookmarks: ({
            question: {
                topic: {
                    name: string;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string | null;
                    categoryId: string;
                    slug: string;
                    isActive: boolean;
                    sortOrder: number;
                    estimatedMinutes: number;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                topicId: string;
                type: string;
                isActive: boolean;
                content: string;
                contentHash: string;
                difficulty: number;
                aiGenerated: boolean;
                explanation: string | null;
                version: number;
                mediaUrl: string | null;
                source: string;
                importBatchId: string | null;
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
    toggleBookmark(userId: string, questionId: string): Promise<{
        bookmarked: boolean;
    }>;
}
