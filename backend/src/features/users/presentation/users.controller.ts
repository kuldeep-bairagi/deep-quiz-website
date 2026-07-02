import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  UseGuards,
  Req,
  ForbiddenException,
  Body,
} from '@nestjs/common';
import { UsersService } from '../application/users.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Req() req: any) {
    return this.usersService.findOne(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id')
  @Patch(':id')
  update(@Param('id') id: string, @Req() req: any, @Body() updateDto: any) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Cannot update another user');
    }
    return this.usersService.update(id, updateDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/analytics')
  getAnalytics(@Param('id') id: string, @Req() req: any) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Cannot access another user analytics');
    }
    return this.usersService.getAnalytics(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/dashboard')
  getAdvancedDashboard(@Param('id') id: string, @Req() req: any) {
    if (req.user.id !== id && req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Cannot access another user dashboard');
    }
    return this.usersService.getAdvancedDashboard(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/bookmarks/:questionId')
  toggleBookmark(
    @Param('id') id: string,
    @Param('questionId') questionId: string,
  ) {
    return this.usersService.toggleBookmark(id, questionId);
  }
}
