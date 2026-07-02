import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCategoryDto } from '../presentation/dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  private slugify(value: string) {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  async create(createCategoryDto: CreateCategoryDto) {
    const slug = this.slugify(createCategoryDto.name);
    return this.prisma.category.create({
      data: {
        ...createCategoryDto,
        slug,
      },
    });
  }

  async findAll() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      include: {
        topics: {
          where: { isActive: true },
          include: {
            questions: {
              where: { status: 'APPROVED', isActive: true },
              select: { id: true },
            },
            quizSessions: {
              where: { status: 'COMPLETED' },
              select: { id: true },
            },
          },
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return categories.map((cat) => {
      let totalQuestions = 0;
      let totalPlays = 0;
      cat.topics.forEach((t) => {
        totalQuestions += t.questions.length;
        totalPlays += t.quizSessions.length;
      });

      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        quizCount: cat.topics.length,
        questionCount: totalQuestions,
        totalPlays,
      };
    });
  }

  async findOne(idOrSlug: string) {
    const category = await this.prisma.category.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        topics: {
          where: { isActive: true },
          include: {
            questions: {
              where: { status: 'APPROVED', isActive: true },
              select: { difficulty: true },
            },
            quizSessions: {
              where: { status: 'COMPLETED' },
              select: { id: true },
            },
          },
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        },
      },
    });
    if (!category) {
      throw new NotFoundException(`Category #${idOrSlug} not found`);
    }

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      icon: category.icon,
      quizzes: category.topics.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        description: t.description,
        estimatedMinutes: t.estimatedMinutes,
        questionCount: t.questions.length,
        playCount: t.quizSessions.length,
        difficulty:
          t.questions.length > 0
            ? Math.round(
                t.questions.reduce((sum, q) => sum + q.difficulty, 0) /
                  t.questions.length,
              )
            : 1,
      })),
    };
  }

  async update(id: string, dto: Partial<CreateCategoryDto>) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }

    const data: any = { ...dto };
    if (dto.name && dto.name !== category.name) {
      const slug = this.slugify(dto.name);
      const existing = await this.prisma.category.findFirst({
        where: { slug, id: { not: id } },
      });
      if (existing) {
        throw new BadRequestException('A category with this name already exists');
      }
      data.slug = slug;
    }

    return this.prisma.category.update({ where: { id }, data });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }

    return this.prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
