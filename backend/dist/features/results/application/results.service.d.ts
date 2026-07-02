import { PrismaService } from '../../../prisma/prisma.service';
import { SubmitResultDto } from '../presentation/dto/submit-result.dto';
export declare class ResultsService {
    private prisma;
    constructor(prisma: PrismaService);
    submitResult(userId: string, submitResultDto: SubmitResultDto): Promise<{
        correctAnswers: number;
        xpGained: number;
        id: string;
        userId: string;
        score: number;
        status: string;
        totalQuestions: number;
        topicId: string;
        mode: string;
        startedAt: Date;
        completedAt: Date | null;
    }>;
    private awardBadge;
}
