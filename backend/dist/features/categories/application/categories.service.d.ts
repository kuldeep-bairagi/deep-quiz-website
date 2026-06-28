import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCategoryDto } from '../presentation/dto/create-category.dto';
export declare class CategoriesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createCategoryDto: CreateCategoryDto): Promise<{
        name: string;
        id: string;
        description: string | null;
        slug: string;
    }>;
    findAll(): Promise<{
        name: string;
        id: string;
        description: string | null;
        slug: string;
    }[]>;
    findOne(id: string): Promise<{
        name: string;
        id: string;
        description: string | null;
        slug: string;
    }>;
}
