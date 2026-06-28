import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { ResultsService } from '../application/results.service';
import { SubmitResultDto } from './dto/submit-result.dto';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('results')
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('submit')
  submitResult(@Req() req: any, @Body() submitResultDto: SubmitResultDto) {
    return this.resultsService.submitResult(req.user.id, submitResultDto);
  }
}
