import { PrismaService } from '../../../prisma/prisma.service';
import { CreateQuestionDto } from '../presentation/dto/create-question.dto';
export declare class QuestionsService {
    private prisma;
    constructor(prisma: PrismaService);
    private sanitizeQuestion;
    normalizeContent(content: string): string;
    getContentHash(content: string): string;
    validatePayload(payload: CreateQuestionDto): void;
    create(createQuestionDto: CreateQuestionDto): Promise<{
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
    }>;
    findAll(topicId?: string): Promise<any[]>;
    findOne(id: string): Promise<any>;
    validateAnswer(questionId: string, selectedOptionId: string): Promise<{
        isCorrect: boolean;
        correctOptionId: string | null;
        explanation: string | null;
    }>;
}
