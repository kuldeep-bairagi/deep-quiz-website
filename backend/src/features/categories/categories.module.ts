import { Module } from '@nestjs/common';
import { CategoriesController } from './presentation/categories.controller';
import { CategoriesService } from './application/categories.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CategoriesController],
  providers: [CategoriesService],
})
export class CategoriesModule {}
