import { AiService } from '../application/ai.service';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    extractText(file: Express.Multer.File): Promise<{
        text: string;
    }>;
    generateQuiz(req: any, generateQuizDto: GenerateQuizDto): Promise<{
        success: boolean;
        generatedCount: number;
        questions: ({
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
        })[];
        topicId: string;
        fallback?: undefined;
    } | {
        success: boolean;
        generatedCount: number;
        questions: ({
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
        })[];
        topicId: string;
        fallback: boolean;
    }>;
    tutorChat(req: any, message: string, history: any[]): Promise<{
        reply: any;
    }>;
    analyzePerformance(userId: string): Promise<{
        analysis: any;
        mistakesByTopic: Record<string, number>;
    }>;
    generateStudyPlan(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        topicId: string;
        content: import("@prisma/client/runtime/library").JsonValue;
    }>;
    generateFlashcards(topicId: string): Promise<{
        id: string;
        topicId: string;
        aiGenerated: boolean;
        front: string;
        back: string;
    }[]>;
}
