import { CategoriesService } from '../application/categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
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
