import { ResultsService } from '../application/results.service';
import { SubmitResultDto } from './dto/submit-result.dto';
export declare class ResultsController {
    private readonly resultsService;
    constructor(resultsService: ResultsService);
    submitResult(req: any, submitResultDto: SubmitResultDto): Promise<{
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
}
