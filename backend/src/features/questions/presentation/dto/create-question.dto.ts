import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsUUID,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOptionDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsBoolean()
  isCorrect: boolean;
}

export class CreateQuestionDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsInt()
  @Min(1)
  @Max(5)
  difficulty: number;

  @IsUUID()
  @IsNotEmpty()
  topicId: string;

  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  options: CreateOptionDto[];

  @IsString()
  @IsOptional()
  explanation?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  source?: string;

  @IsBoolean()
  @IsOptional()
  aiGenerated?: boolean;

  @IsString()
  @IsOptional()
  importBatchId?: string;
}
