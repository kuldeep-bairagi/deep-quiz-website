import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateQuestionDto } from '../presentation/dto/create-question.dto';
import { Prisma } from '@prisma/client';
import { createHash } from 'crypto';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  private sanitizeQuestion(question: any, revealAnswers = false) {
    const { contentHash, importBatchId, ...safeQuestion } = question;
    return {
      ...safeQuestion,
      explanation: revealAnswers ? question.explanation : undefined,
      options: question.options.map(({ isCorrect, ...opt }: any) =>
        revealAnswers ? { ...opt, isCorrect } : opt,
      ),
    };
  }

  normalizeContent(content: string) {
    return content.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  getContentHash(content: string) {
    return createHash('sha256').update(this.normalizeContent(content)).digest('hex');
  }

  validatePayload(payload: CreateQuestionDto) {
    const content = payload.content?.trim();
    if (!content || content.length < 8) {
      throw new BadRequestException('Question content must be at least 8 characters');
    }

    if (!payload.options || payload.options.length < 2 || payload.options.length > 6) {
      throw new BadRequestException('Questions must have 2 to 6 options');
    }

    const optionTexts = payload.options.map((option) =>
      option.content.trim().replace(/\s+/g, ' ').toLowerCase(),
    );
    if (optionTexts.some((text) => !text)) {
      throw new BadRequestException('Every option must include content');
    }

    const uniqueOptions = new Set(payload.options.map(o => o.content));
    if (uniqueOptions.size !== payload.options.length) {
      console.error('Duplicate options found:', payload.options);
      throw new BadRequestException('Options must be unique for each question');
    }

    const correctCount = payload.options.filter((option) => option.isCorrect).length;
    if (correctCount !== 1) {
      throw new BadRequestException('Exactly one option must be marked correct');
    }
  }

  async create(createQuestionDto: CreateQuestionDto) {
    this.validatePayload(createQuestionDto);

    const {
      content,
      difficulty,
      topicId,
      options,
      explanation,
      status,
      source,
      aiGenerated,
      importBatchId,
    } = createQuestionDto;

    const topic = await this.prisma.topic.findUnique({
      where: { id: topicId },
    });
    if (!topic || !topic.isActive) {
      throw new NotFoundException(`Topic #${topicId} not found`);
    }

    const contentHash = this.getContentHash(content);

    try {
      return await this.prisma.question.create({
        data: {
          content: content.trim(),
          contentHash,
          difficulty,
          topicId,
          explanation: explanation?.trim(),
          status: status ?? 'APPROVED',
          source: source ?? (aiGenerated ? 'AI' : 'OFFLINE'),
          aiGenerated: aiGenerated ?? false,
          importBatchId,
          options: {
            create: options.map((option, index) => ({
              content: option.content.trim(),
              isCorrect: option.isCorrect,
              sortOrder: index,
            })),
          },
        },
        include: {
          options: { orderBy: { sortOrder: 'asc' } },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Duplicate question detected for this topic');
      }
      throw error;
    }
  }

  async findAll(topicId?: string) {
    const where = {
      status: 'APPROVED',
      isActive: true,
      ...(topicId ? { topicId } : {}),
    };

    const questions = topicId
      ? await this.prisma.question.findMany({
          where,
          include: {
            options: { orderBy: { sortOrder: 'asc' } },
            topic: true,
          },
          orderBy: { createdAt: 'asc' },
        })
      : await this.prisma.question.findMany({
          where,
          include: { options: { orderBy: { sortOrder: 'asc' } } },
          orderBy: { createdAt: 'asc' },
        });

    return questions.map((q) => this.sanitizeQuestion(q));
  }

  async findOne(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: {
        options: { orderBy: { sortOrder: 'asc' } },
        topic: true,
      },
    });
    if (!question || !question.isActive || question.status !== 'APPROVED') {
      throw new NotFoundException(`Question #${id} not found`);
    }
    return this.sanitizeQuestion(question);
  }

  async validateAnswer(questionId: string, selectedOptionId: string) {
    const [question, option] = await Promise.all([
      this.prisma.question.findUnique({
        where: { id: questionId },
        select: {
          id: true,
          explanation: true,
          isActive: true,
          status: true,
        },
      }),
      this.prisma.option.findUnique({
        where: { id: selectedOptionId },
      }),
    ]);
    if (!question || !question.isActive || question.status !== 'APPROVED') {
      throw new NotFoundException(`Question #${questionId} not found`);
    }
    if (!option || option.questionId !== questionId) {
      throw new BadRequestException('Invalid option for this question');
    }

    const correctOption = await this.prisma.option.findFirst({
      where: { questionId, isCorrect: true },
    });

    return {
      isCorrect: option.isCorrect,
      correctOptionId: correctOption?.id ?? null,
      explanation: question.explanation ?? null,
    };
  }
}
