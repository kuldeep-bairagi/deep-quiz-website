import { PrismaService } from '../../../prisma/prisma.service';
import { AiService } from '../../ai/application/ai.service';
import { QuestionsService } from '../../questions/application/questions.service';
import { CreateQuestionDto } from '../../questions/presentation/dto/create-question.dto';
type ImportIssue = {
    row: number;
    message: string;
    content?: string;
};
export declare class AdminService {
    private prisma;
    private aiService;
    private questionsService;
    constructor(prisma: PrismaService, aiService: AiService, questionsService: QuestionsService);
    getBillingStats(): Promise<{
        activeSubscriptions: number;
        canceledSubscriptions: number;
        mrr: number;
        arr: number;
        revenue: number;
        recentInvoices: {
            id: string;
            createdAt: Date;
            userId: string;
            status: string;
            provider: string;
            amount: number;
            currency: string;
            invoiceUrl: string | null;
        }[];
        planDistribution: {
            PRO: number;
            PREMIUM: number;
        };
    }>;
    getDashboardStats(): Promise<{
        totalUsers: number;
        totalQuestions: number;
        pendingQuestions: number;
        totalSessions: number;
    }>;
    getQuestions(page?: number, limit?: number, status?: string, topicId?: string): Promise<{
        data: ({
            topic: {
                category: {
                    name: string;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string | null;
                    slug: string;
                    isActive: boolean;
                    sortOrder: number;
                    icon: string | null;
                };
            } & {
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
            tags: {
                name: string;
                id: string;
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
        total: number;
        page: number;
        limit: number;
    }>;
    createQuestion(dto: CreateQuestionDto): Promise<{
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
    updateQuestion(id: string, dto: Partial<CreateQuestionDto>): Promise<{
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
    }>;
    updateQuestionStatus(id: string, status: string): Promise<{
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
    deleteQuestion(id: string): Promise<{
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
    importCsv(file: Express.Multer.File, topicId: string): Promise<{
        batchId: string;
        totalRows: number;
        imported: number;
        duplicates: ImportIssue[];
        invalid: ImportIssue[];
    }>;
    importJson(payload: unknown, topicId: string): Promise<{
        batchId: string;
        totalRows: number;
        imported: number;
        duplicates: ImportIssue[];
        invalid: ImportIssue[];
    }>;
    private importQuestions;
    private csvRowToQuestion;
    private jsonRowToQuestion;
    private resolveCorrectIndex;
    private resolveDifficulty;
    private resolveStatus;
    bulkGenerateAiQuestions(topicName: string, count: number): Promise<{
        success: boolean;
        generated: number;
        topicId: string;
    }>;
    uploadMedia(file: Express.Multer.File): Promise<{
        url: string;
    }>;
    getCategories(includeInactive?: boolean): Promise<({
        _count: {
            topics: number;
        };
        topics: ({
            _count: {
                quizSessions: number;
                questions: number;
            };
        } & {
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
        })[];
    } & {
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        slug: string;
        isActive: boolean;
        sortOrder: number;
        icon: string | null;
    })[]>;
    createCategory(data: {
        name: string;
        description?: string;
        icon?: string;
        sortOrder?: number;
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        slug: string;
        isActive: boolean;
        sortOrder: number;
        icon: string | null;
    }>;
    updateCategory(id: string, data: any): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        slug: string;
        isActive: boolean;
        sortOrder: number;
        icon: string | null;
    }>;
    deleteCategory(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        slug: string;
        isActive: boolean;
        sortOrder: number;
        icon: string | null;
    }>;
    getTopics(categoryId?: string, includeInactive?: boolean): Promise<({
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            slug: string;
            isActive: boolean;
            sortOrder: number;
            icon: string | null;
        };
        _count: {
            quizSessions: number;
            questions: number;
        };
    } & {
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
    })[]>;
    createTopic(data: {
        name: string;
        description?: string;
        categoryId: string;
        sortOrder?: number;
        estimatedMinutes?: number;
    }): Promise<{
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
    }>;
    updateTopic(id: string, data: any): Promise<{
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
    }>;
    deleteTopic(id: string): Promise<{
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
    }>;
    getTags(): Promise<{
        name: string;
        id: string;
    }[]>;
    createTag(name: string): Promise<{
        name: string;
        id: string;
    }>;
    private slugify;
    private uniqueTopicSlug;
}
export {};
