import { ReviewService } from '../application/review.service';
export declare class ReviewController {
    private readonly reviewService;
    constructor(reviewService: ReviewService);
    getMistakes(req: any): Promise<({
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
