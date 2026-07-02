import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  Query,
  Param,
  Patch,
} from '@nestjs/common';
import { SocialService } from '../application/social.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('social')
@UseGuards(JwtAuthGuard)
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Post('messages')
  sendMessage(
    @Req() req: any,
    @Body() body: { content: string; receiverId?: string; groupId?: string },
  ) {
    return this.socialService.sendMessage(
      req.user.id,
      body.content,
      body.receiverId,
      body.groupId,
    );
  }

  @Get('messages')
  getMessages(
    @Req() req: any,
    @Query('userId') otherUserId?: string,
    @Query('groupId') groupId?: string,
  ) {
    return this.socialService.getMessages(req.user.id, otherUserId, groupId);
  }

  @Post('challenges')
  sendChallenge(
    @Req() req: any,
    @Body() body: { challengedId: string; topicId: string; wager: number },
  ) {
    return this.socialService.sendChallenge(
      req.user.id,
      body.challengedId,
      body.topicId,
      body.wager,
    );
  }

  @Get('challenges')
  getMyChallenges(@Req() req: any) {
    return this.socialService.getMyChallenges(req.user.id);
  }

  @Patch('challenges/:id')
  updateChallengeStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.socialService.updateChallengeStatus(req.user.id, id, status);
  }
}
