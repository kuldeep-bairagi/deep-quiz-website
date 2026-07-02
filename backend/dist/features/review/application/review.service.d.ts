import { PrismaService } from '../../../prisma/prisma.service';
export declare class ReviewService {
    private prisma;
    constructor(prisma: PrismaService);
    getMistakes(userId: string): Promise<({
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
            options: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                questionId: string;
                sortOrder: number;
                content: string;
                isCorrect: boolean;
            }[];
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
        chosenOption: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            questionId: string;
            sortOrder: number;
            content: string;
            isCorrect: boolean;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        questionId: string;
        chosenOptionId: string;
    })[]>;
}
