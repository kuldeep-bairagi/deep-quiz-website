import { Module } from '@nestjs/common';
import { SocialController } from './presentation/social.controller';
import { SocialService } from './application/social.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SocialController],
  providers: [SocialService],
  exports: [SocialService],
})
export class SocialModule {}
