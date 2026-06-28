import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateQuestionDto } from '../presentation/dto/create-question.dto';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async create(createQuestionDto: CreateQuestionDto) {
    const { content, difficulty, topicId, options } = createQuestionDto;
    
    return this.prisma.question.create({
      data: {
        content,
        difficulty,
        topicId,
        options: {
          create: options,
        },
      },
      include: {
        options: true,
      },
    });
  }

  async findAll(topicId?: string) {
    if (topicId) {
      return this.prisma.question.findMany({
        where: { topicId },
        include: { options: true },
      });
    }
    return this.prisma.question.findMany({
      include: { options: true },
    });
  }

  async findOne(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: { options: true, topic: true },
    });
    if (!question) {
      throw new NotFoundException(`Question #${id} not found`);
    }
    return question;
  }
}
