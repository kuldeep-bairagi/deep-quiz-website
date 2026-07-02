import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AiService } from '../application/ai.service';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { PlanGuard } from '../../../common/guards/plan.guard';
import { RequirePlan } from '../../../common/decorators/plans.decorator';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('extract-text')
  @UseInterceptors(FileInterceptor('file'))
  async extractText(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    const text = await this.aiService.extractTextFromFile(file);
    return { text };
  }

  @UseGuards(JwtAuthGuard)
  @Post('generate-quiz')
  generateQuiz(@Req() req: any, @Body() generateQuizDto: GenerateQuizDto) {
    return this.aiService.generateQuiz(generateQuizDto, req.user.id);
  }

  @UseGuards(JwtAuthGuard, PlanGuard)
  @RequirePlan('PRO')
  @Post('tutor')
  tutorChat(
    @Req() req: any,
    @Body('message') message: string,
    @Body('history') history: any[],
  ) {
    return this.aiService.tutorChat(req.user.id, message, history);
  }

  @UseGuards(JwtAuthGuard, PlanGuard)
  @RequirePlan('PRO')
  @Get('analysis/:userId')
  analyzePerformance(@Param('userId') userId: string) {
    return this.aiService.analyzePerformance(userId);
  }

  @UseGuards(JwtAuthGuard, PlanGuard)
  @RequirePlan('PRO')
  @Post('study-plan')
  generateStudyPlan(@Req() req: any) {
    return this.aiService.generateStudyPlan(req.user.id);
  }

  @UseGuards(JwtAuthGuard, PlanGuard)
  @RequirePlan('PRO')
  @Post('flashcards')
  generateFlashcards(@Body('topicId') topicId: string) {
    return this.aiService.generateFlashcards(topicId);
  }
}
