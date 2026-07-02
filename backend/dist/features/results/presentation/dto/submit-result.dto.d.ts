export declare class AnswerDto {
    questionId: string;
    selectedOptionId: string;
}
export declare class SubmitResultDto {
    sessionId?: string;
    topicId: string;
    totalQuestions?: number;
    answers: AnswerDto[];
}
