import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTopicDto } from '../presentation/dto/create-topic.dto';
export declare class TopicsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createTopicDto: CreateTopicDto): Promise<{
        name: string;
        id: string;
        description: string | null;
        categoryId: string;
        slug: string;
    }>;
    findAll(categoryId?: string): Promise<{
        name: string;
        id: string;
        description: string | null;
        categoryId: string;
        slug: string;
    }[]>;
    findOne(id: string): Promise<{
        category: {
            name: string;
            id: string;
            description: string | null;
            slug: string;
        };
    } & {
        name: string;
        id: string;
        description: string | null;
        categoryId: string;
        slug: string;
    }>;
}
