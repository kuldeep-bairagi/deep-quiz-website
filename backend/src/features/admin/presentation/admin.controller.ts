import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminService } from '../application/admin.service';
import { AdminGuard } from './guards/admin.guard';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('billing/stats')
  getBillingStats() {
    return this.adminService.getBillingStats();
  }

  @Get('questions')
  getQuestions(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('status') status: string,
  ) {
    return this.adminService.getQuestions(
      Number(page) || 1,
      Number(limit) || 50,
      status,
    );
  }

  @Patch('questions/:id/status')
  updateQuestionStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.adminService.updateQuestionStatus(id, status);
  }

  @Delete('questions/:id')
  deleteQuestion(@Param('id') id: string) {
    return this.adminService.deleteQuestion(id);
  }

  @Post('questions/import')
  @UseInterceptors(FileInterceptor('file'))
  importCsv(
    @UploadedFile() file: Express.Multer.File,
    @Body('topicId') topicId: string,
  ) {
    return this.adminService.importCsv(file, topicId);
  }

  @Post('questions/import-json')
  importJson(
    @Body('payload') payload: unknown,
    @Body('topicId') topicId: string,
  ) {
    return this.adminService.importJson(payload, topicId);
  }

  @Post('questions/ai-bulk')
  bulkGenerateAiQuestions(
    @Body('topicName') topicName: string,
    @Body('count') count: number,
  ) {
    return this.adminService.bulkGenerateAiQuestions(topicName, count);
  }

  @Post('media/upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadMedia(@UploadedFile() file: Express.Multer.File) {
    return this.adminService.uploadMedia(file);
  }

  @Get('categories')
  getCategories() {
    return this.adminService.getCategories();
  }

  @Get('tags')
  getTags() {
    return this.adminService.getTags();
  }

  @Post('tags')
  createTag(@Body('name') name: string) {
    return this.adminService.createTag(name);
  }
}
