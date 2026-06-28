import { PrismaService } from '../../../prisma/prisma.service';
import { AiService } from '../../ai/application/ai.service';
export declare class AdminService {
    private prisma;
    private aiService;
    constructor(prisma: PrismaService, aiService: AiService);
    getDashboardStats(): Promise<{
        totalUsers: number;
        totalQuestions: number;
        pendingQuestions: number;
        totalSessions: number;
    }>;
    getQuestions(page?: number, limit?: number, status?: string): Promise<{
        data: ({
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
            tags: {
                name: string;
                id: string;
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
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    updateQuestionStatus(id: string, status: string): Promise<{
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
    deleteQuestion(id: string): Promise<{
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
    importCsv(file: Express.Multer.File, topicId: string): Promise<{
        imported: number;
    }>;
    bulkGenerateAiQuestions(topicName: string, count: number): Promise<{
        success: boolean;
        generated: number;
    }>;
    uploadMedia(file: Express.Multer.File): Promise<{
        url: string;
    }>;
    getCategories(): Promise<({
        topics: {
            name: string;
            id: string;
            description: string | null;
            categoryId: string;
            slug: string;
        }[];
    } & {
        name: string;
        id: string;
        description: string | null;
        slug: string;
    })[]>;
    getTags(): Promise<{
        name: string;
        id: string;
    }[]>;
    createTag(name: string): Promise<{
        name: string;
        id: string;
    }>;
}
