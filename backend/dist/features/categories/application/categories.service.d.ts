import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCategoryDto } from '../presentation/dto/create-category.dto';
export declare class CategoriesService {
    private prisma;
    constructor(prisma: PrismaService);
    private slugify;
    create(createCategoryDto: CreateCategoryDto): Promise<{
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
    findAll(): Promise<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        quizCount: number;
        questionCount: number;
        totalPlays: number;
    }[]>;
    findOne(idOrSlug: string): Promise<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        quizzes: {
            id: string;
            name: string;
            slug: string;
            description: string | null;
            estimatedMinutes: number;
            questionCount: number;
            playCount: number;
            difficulty: number;
        }[];
    }>;
    update(id: string, dto: Partial<CreateCategoryDto>): Promise<{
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
    remove(id: string): Promise<{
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
}
