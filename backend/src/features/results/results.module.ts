import { Module } from '@nestjs/common';
import { ResultsController } from './presentation/results.controller';
import { ResultsService } from './application/results.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ResultsController],
  providers: [ResultsService],
  exports: [ResultsService],
})
export class ResultsModule {}
