import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTopicDto } from '../presentation/dto/create-topic.dto';
export declare class TopicsService {
    private prisma;
    constructor(prisma: PrismaService);
    private slugify;
    private uniqueSlug;
    create(createTopicDto: CreateTopicDto): Promise<{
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
    findAll(categoryId?: string): Promise<({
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
    findOne(id: string): Promise<{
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
    }>;
    update(id: string, dto: Partial<CreateTopicDto>): Promise<{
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
    remove(id: string): Promise<{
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
}
