import { Module } from '@nestjs/common';
import { UsersService } from './application/users.service';
import { UsersController } from './presentation/users.controller';
import { ProgressService } from './application/progress.service';
import { ProgressController } from './presentation/progress.controller';

@Module({
  imports: [],
  controllers: [UsersController, ProgressController],
  providers: [UsersService, ProgressService],
  exports: [UsersService],
})
export class UsersModule {}
