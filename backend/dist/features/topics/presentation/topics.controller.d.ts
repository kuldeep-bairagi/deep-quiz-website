import { TopicsService } from '../application/topics.service';
import { CreateTopicDto } from './dto/create-topic.dto';
export declare class TopicsController {
    private readonly topicsService;
    constructor(topicsService: TopicsService);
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
