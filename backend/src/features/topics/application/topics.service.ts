import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTopicDto } from '../presentation/dto/create-topic.dto';

@Injectable()
export class TopicsService {
  constructor(private prisma: PrismaService) {}

  async create(createTopicDto: CreateTopicDto) {
    const slug = createTopicDto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return this.prisma.topic.create({
      data: {
        ...createTopicDto,
        slug,
      },
    });
  }

  async findAll(categoryId?: string) {
    if (categoryId) {
      return this.prisma.topic.findMany({ where: { categoryId } });
    }
    return this.prisma.topic.findMany();
  }

  async findOne(id: string) {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!topic) {
      throw new NotFoundException(`Topic #${id} not found`);
    }
    return topic;
  }
}
