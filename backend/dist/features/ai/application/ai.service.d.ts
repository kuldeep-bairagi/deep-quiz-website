import { QuestionsService } from '../../questions/application/questions.service';
import { GenerateQuizDto } from '../presentation/dto/generate-quiz.dto';
import { PrismaService } from '../../../prisma/prisma.service';
export declare class AiService {
    private readonly questionsService;
    private prisma;
    private genAI;
    private model;
    constructor(questionsService: QuestionsService, prisma: PrismaService);
    private checkLimits;
    private logAction;
    generateQuiz(generateQuizDto: GenerateQuizDto, userId?: string): Promise<{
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
    extractTextFromFile(file: Express.Multer.File): Promise<string>;
    tutorChat(userId: string, message: string, history?: any[]): Promise<{
        reply: any;
    }>;
    analyzePerformance(userId: string): Promise<{
        analysis: any;
        mistakesByTopic: Record<string, number>;
    }>;
    generateStudyPlan(userId: string): Promise<{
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
    private generateQuestionsFromSyllabusLocal;
    private generateQuestionsFromTopicLocal;
}
