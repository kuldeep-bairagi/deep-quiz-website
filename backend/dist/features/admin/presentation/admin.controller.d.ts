import { AdminService } from '../application/admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboardStats(): Promise<{
        totalUsers: number;
        totalQuestions: number;
        pendingQuestions: number;
        totalSessions: number;
    }>;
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
    getQuestions(page: string, limit: string, status: string): Promise<{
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
        duplicates: {
            row: number;
            message: string;
            content?: string;
        }[];
        invalid: {
            row: number;
            message: string;
            content?: string;
        }[];
    }>;
    importJson(payload: unknown, topicId: string): Promise<{
        batchId: string;
        totalRows: number;
        imported: number;
        duplicates: {
            row: number;
            message: string;
            content?: string;
        }[];
        invalid: {
            row: number;
            message: string;
            content?: string;
        }[];
    }>;
    bulkGenerateAiQuestions(topicName: string, count: number): Promise<{
        success: boolean;
        generated: number;
        topicId: string;
    }>;
    uploadMedia(file: Express.Multer.File): Promise<{
        url: string;
    }>;
    getCategories(): Promise<({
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
    getTags(): Promise<{
        name: string;
        id: string;
    }[]>;
    createTag(name: string): Promise<{
        name: string;
        id: string;
    }>;
}
