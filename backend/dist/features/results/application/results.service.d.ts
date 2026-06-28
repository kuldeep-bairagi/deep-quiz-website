import { PrismaService } from '../../../prisma/prisma.service';
import { SubmitResultDto } from '../presentation/dto/submit-result.dto';
export declare class ResultsService {
    private prisma;
    constructor(prisma: PrismaService);
    submitResult(userId: string, submitResultDto: SubmitResultDto): Promise<{
        id: string;
        userId: string;
        score: number;
        status: string;
        topicId: string;
        startedAt: Date;
        completedAt: Date | null;
    }>;
    private awardBadge;
}
