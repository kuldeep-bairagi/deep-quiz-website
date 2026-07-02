import { Module } from '@nestjs/common';
import { CommunityController } from './presentation/community.controller';
import { CommunityService } from './application/community.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CommunityController],
  providers: [CommunityService],
  exports: [CommunityService],
})
export class CommunityModule {}
