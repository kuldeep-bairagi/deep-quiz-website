"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuestionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
let QuestionsService = class QuestionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    sanitizeQuestion(question, revealAnswers = false) {
        const { contentHash, importBatchId, ...safeQuestion } = question;
        return {
            ...safeQuestion,
            explanation: revealAnswers ? question.explanation : undefined,
            options: question.options.map(({ isCorrect, ...opt }) => revealAnswers ? { ...opt, isCorrect } : opt),
        };
    }
    normalizeContent(content) {
        return content.trim().replace(/\s+/g, ' ').toLowerCase();
    }
    getContentHash(content) {
        return (0, crypto_1.createHash)('sha256').update(this.normalizeContent(content)).digest('hex');
    }
    validatePayload(payload) {
        const content = payload.content?.trim();
        if (!content || content.length < 8) {
            throw new common_1.BadRequestException('Question content must be at least 8 characters');
        }
        if (!payload.options || payload.options.length < 2 || payload.options.length > 6) {
            throw new common_1.BadRequestException('Questions must have 2 to 6 options');
        }
        const optionTexts = payload.options.map((option) => option.content.trim().replace(/\s+/g, ' ').toLowerCase());
        if (optionTexts.some((text) => !text)) {
            throw new common_1.BadRequestException('Every option must include content');
        }
        const uniqueOptions = new Set(payload.options.map(o => o.content));
        if (uniqueOptions.size !== payload.options.length) {
            console.error('Duplicate options found:', payload.options);
            throw new common_1.BadRequestException('Options must be unique for each question');
        }
        const correctCount = payload.options.filter((option) => option.isCorrect).length;
        if (correctCount !== 1) {
            throw new common_1.BadRequestException('Exactly one option must be marked correct');
        }
    }
    async create(createQuestionDto) {
        this.validatePayload(createQuestionDto);
        const { content, difficulty, topicId, options, explanation, status, source, aiGenerated, importBatchId, } = createQuestionDto;
        const topic = await this.prisma.topic.findUnique({
            where: { id: topicId },
        });
        if (!topic || !topic.isActive) {
            throw new common_1.NotFoundException(`Topic #${topicId} not found`);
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
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new common_1.BadRequestException('Duplicate question detected for this topic');
            }
            throw error;
        }
    }
    async findAll(topicId) {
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
    async findOne(id) {
        const question = await this.prisma.question.findUnique({
            where: { id },
            include: {
                options: { orderBy: { sortOrder: 'asc' } },
                topic: true,
            },
        });
        if (!question || !question.isActive || question.status !== 'APPROVED') {
            throw new common_1.NotFoundException(`Question #${id} not found`);
        }
        return this.sanitizeQuestion(question);
    }
    async validateAnswer(questionId, selectedOptionId) {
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
            throw new common_1.NotFoundException(`Question #${questionId} not found`);
        }
        if (!option || option.questionId !== questionId) {
            throw new common_1.BadRequestException('Invalid option for this question');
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
};
exports.QuestionsService = QuestionsService;
exports.QuestionsService = QuestionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], QuestionsService);
//# sourceMappingURL=questions.service.js.map