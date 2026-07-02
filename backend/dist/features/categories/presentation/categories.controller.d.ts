import { CategoriesService } from '../application/categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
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
    findOne(id: string): Promise<{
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
    update(id: string, updateCategoryDto: Partial<CreateCategoryDto>): Promise<{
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
