import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { ReviewService } from '../application/review.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @UseGuards(JwtAuthGuard)
  @Get('mistakes')
  getMistakes(@Req() req: any) {
    return this.reviewService.getMistakes(req.user.id);
  }
}
