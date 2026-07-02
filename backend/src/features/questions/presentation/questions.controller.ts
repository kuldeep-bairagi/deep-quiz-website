import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { QuestionsService } from '../application/questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { AdminGuard } from '../../admin/presentation/guards/admin.guard';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  create(@Body() createQuestionDto: CreateQuestionDto) {
    return this.questionsService.create(createQuestionDto);
  }

  @Get()
  findAll(@Query('topicId') topicId?: string) {
    return this.questionsService.findAll(topicId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('validate-answer')
  validateAnswer(
    @Body('questionId') questionId: string,
    @Body('selectedOptionId') selectedOptionId: string,
  ) {
    return this.questionsService.validateAnswer(questionId, selectedOptionId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.questionsService.findOne(id);
  }
}
