import { ResultsService } from '../application/results.service';
import { SubmitResultDto } from './dto/submit-result.dto';
export declare class ResultsController {
    private readonly resultsService;
    constructor(resultsService: ResultsService);
    submitResult(req: any, submitResultDto: SubmitResultDto): Promise<{
        id: string;
        userId: string;
        score: number;
        status: string;
        topicId: string;
        startedAt: Date;
        completedAt: Date | null;
    }>;
}
