import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTopicDto } from '../presentation/dto/create-topic.dto';

@Injectable()
export class TopicsService {
  constructor(private prisma: PrismaService) {}

  private slugify(value: string) {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private async uniqueSlug(baseName: string, currentId?: string) {
    const base = this.slugify(baseName);
    let slug = base;
    let suffix = 2;

    while (
      await this.prisma.topic.findFirst({
        where: {
          slug,
          ...(currentId ? { id: { not: currentId } } : {}),
        },
      })
    ) {
      slug = `${base}-${suffix}`;
      suffix++;
    }

    return slug;
  }

  async create(createTopicDto: CreateTopicDto) {
    const category = await this.prisma.category.findUnique({
      where: { id: createTopicDto.categoryId },
    });
    if (!category || !category.isActive) {
      throw new NotFoundException('Category not found');
    }

    const duplicate = await this.prisma.topic.findFirst({
      where: {
        categoryId: createTopicDto.categoryId,
        name: createTopicDto.name,
      },
    });
    if (duplicate) {
      throw new BadRequestException('A topic with this name already exists');
    }

    const slug = await this.uniqueSlug(createTopicDto.name);
    return this.prisma.topic.create({
      data: {
        ...createTopicDto,
        slug,
      },
    });
  }

  async findAll(categoryId?: string) {
    const include = {
      category: true,
      _count: {
        select: {
          questions: {
            where: { status: 'APPROVED', isActive: true },
          },
          quizSessions: {
            where: { status: 'COMPLETED' },
          },
        },
      },
    };

    if (categoryId) {
      return this.prisma.topic.findMany({
        where: { categoryId, isActive: true },
        include,
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      });
    }
    return this.prisma.topic.findMany({
      where: { isActive: true },
      include,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(id: string) {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
      include: {
        category: true,
        _count: {
          select: {
            questions: {
              where: { status: 'APPROVED', isActive: true },
            },
            quizSessions: {
              where: { status: 'COMPLETED' },
            },
          },
        },
      },
    });
    if (!topic) {
      throw new NotFoundException(`Topic #${id} not found`);
    }
    return topic;
  }

  async update(id: string, dto: Partial<CreateTopicDto>) {
    const topic = await this.prisma.topic.findUnique({ where: { id } });
    if (!topic) {
      throw new NotFoundException(`Topic #${id} not found`);
    }

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category || !category.isActive) {
        throw new NotFoundException('Category not found');
      }
    }

    const categoryId = dto.categoryId ?? topic.categoryId;
    if (dto.name && (dto.name !== topic.name || categoryId !== topic.categoryId)) {
      const duplicate = await this.prisma.topic.findFirst({
        where: {
          categoryId,
          name: dto.name,
          id: { not: id },
        },
      });
      if (duplicate) {
        throw new BadRequestException('A topic with this name already exists');
      }
    }

    const data: any = { ...dto };
    if (dto.name && dto.name !== topic.name) {
      data.slug = await this.uniqueSlug(dto.name, id);
    }

    return this.prisma.topic.update({ where: { id }, data });
  }

  async remove(id: string) {
    const topic = await this.prisma.topic.findUnique({ where: { id } });
    if (!topic) {
      throw new NotFoundException(`Topic #${id} not found`);
    }

    return this.prisma.topic.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
