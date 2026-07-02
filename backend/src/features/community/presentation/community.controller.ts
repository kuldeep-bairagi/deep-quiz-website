import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  Query,
  Param,
} from '@nestjs/common';
import { CommunityService } from '../application/community.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('community')
@UseGuards(JwtAuthGuard)
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post('posts')
  createPost(
    @Req() req: any,
    @Body() body: { content: string; groupId?: string; topicId?: string },
  ) {
    return this.communityService.createPost(
      req.user.id,
      body.content,
      body.groupId,
      body.topicId,
    );
  }

  @Get('posts')
  getPosts(@Query('groupId') groupId?: string) {
    return this.communityService.getPosts(groupId);
  }

  @Post('comments')
  createComment(
    @Req() req: any,
    @Body() body: { postId: string; content: string },
  ) {
    return this.communityService.createComment(
      req.user.id,
      body.postId,
      body.content,
    );
  }

  @Get('comments/:postId')
  getComments(@Param('postId') postId: string) {
    return this.communityService.getComments(postId);
  }

  @Post('groups')
  createGroup(
    @Req() req: any,
    @Body() body: { name: string; description?: string; isPrivate?: boolean },
  ) {
    return this.communityService.createGroup(
      req.user.id,
      body.name,
      body.description,
      body.isPrivate,
    );
  }

  @Get('groups')
  getGroups(@Query('my') my?: string, @Req() req?: any) {
    return this.communityService.getGroups(
      my === 'true' ? req.user.id : undefined,
    );
  }

  @Post('groups/:id/join')
  joinGroup(@Req() req: any, @Param('id') id: string) {
    return this.communityService.joinGroup(req.user.id, id);
  }
}
