import { PrismaService } from '../../../prisma/prisma.service';
import { CreateQuestionDto } from '../presentation/dto/create-question.dto';
export declare class QuestionsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createQuestionDto: CreateQuestionDto): Promise<{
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
    }>;
    findAll(topicId?: string): Promise<({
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
    })[]>;
    findOne(id: string): Promise<{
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
    }>;
}
