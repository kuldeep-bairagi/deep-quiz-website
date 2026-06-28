import { IsInt, IsNotEmpty, IsString, IsUUID, Max, Min, IsOptional } from 'class-validator';

export class GenerateQuizDto {
  @IsOptional()
  @IsUUID()
  topicId?: string;

  @IsString()
  @IsNotEmpty()
  topicName: string;

  @IsInt()
  @Min(1)
  @Max(20)
  questionCount: number;

  @IsInt()
  @Min(1)
  @Max(5)
  difficulty: number;
}
