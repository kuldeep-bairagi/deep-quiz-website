import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { AiService } from '../application/ai.service';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate-quiz')
  generateQuiz(@Req() req: any, @Body() generateQuizDto: GenerateQuizDto) {
    return this.aiService.generateQuiz(generateQuizDto, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('tutor')
  tutorChat(@Req() req: any, @Body('message') message: string, @Body('history') history: any[]) {
    return this.aiService.tutorChat(req.user.id, message, history);
  }

  @UseGuards(JwtAuthGuard)
  @Get('analysis/:userId')
  analyzePerformance(@Param('userId') userId: string) {
    return this.aiService.analyzePerformance(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('study-plan')
  generateStudyPlan(@Req() req: any) {
    return this.aiService.generateStudyPlan(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('flashcards')
  generateFlashcards(@Body('topicId') topicId: string) {
    return this.aiService.generateFlashcards(topicId);
  }
}
