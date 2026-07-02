export declare class CreateOptionDto {
    content: string;
    isCorrect: boolean;
}
export declare class CreateQuestionDto {
    content: string;
    difficulty: number;
    topicId: string;
    options: CreateOptionDto[];
    explanation?: string;
    status?: string;
    source?: string;
    aiGenerated?: boolean;
    importBatchId?: string;
}
