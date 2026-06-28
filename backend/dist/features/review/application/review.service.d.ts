import { PrismaService } from '../../../prisma/prisma.service';
export declare class ReviewService {
    private prisma;
    constructor(prisma: PrismaService);
    getMistakes(userId: string): Promise<({
        question: {
            topic: {
                name: string;
                id: string;
                description: string | null;
                categoryId: string;
                slug: string;
            };
            options: {
                id: string;
                questionId: string;
                content: string;
                isCorrect: boolean;
            }[];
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
        chosenOption: {
            id: string;
            questionId: string;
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
