import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  async getMistakes(userId: string) {
    return this.prisma.wrongAnswer.findMany({
      where: { userId },
      include: {
        question: {
          include: {
            options: true,
            topic: true,
          },
        },
        chosenOption: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
