import { ReviewService } from '../application/review.service';
export declare class ReviewController {
    private readonly reviewService;
    constructor(reviewService: ReviewService);
    getMistakes(req: any): Promise<({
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
