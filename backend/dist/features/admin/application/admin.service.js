"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const ai_service_1 = require("../../ai/application/ai.service");
const questions_service_1 = require("../../questions/application/questions.service");
const Papa = __importStar(require("papaparse"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let AdminService = class AdminService {
    prisma;
    aiService;
    questionsService;
    constructor(prisma, aiService, questionsService) {
        this.prisma = prisma;
        this.aiService = aiService;
        this.questionsService = questionsService;
    }
    async getBillingStats() {
        const activeSubscriptions = await this.prisma.subscription.count({
            where: { status: 'ACTIVE', plan: { in: ['PRO', 'PREMIUM'] } },
        });
        const canceledSubscriptions = await this.prisma.subscription.count({
            where: { cancelAtPeriodEnd: true },
        });
        const premiumCount = await this.prisma.subscription.count({ where: { status: 'ACTIVE', plan: 'PREMIUM' } });
        const proCount = await this.prisma.subscription.count({ where: { status: 'ACTIVE', plan: 'PRO' } });
        const mrr = (proCount * 9.99) + (premiumCount * 19.99);
        const arr = mrr * 12;
        const invoices = await this.prisma.invoice.findMany({
            orderBy: { createdAt: 'desc' },
            take: 50
        });
        const monthlyRevenue = await this.prisma.invoice.groupBy({
            by: ['status'],
            _sum: { amount: true },
            where: { status: 'PAID' }
        });
        return {
            activeSubscriptions,
            canceledSubscriptions,
            mrr,
            arr,
            revenue: monthlyRevenue[0]?._sum.amount || 0,
            recentInvoices: invoices,
            planDistribution: {
                PRO: proCount,
                PREMIUM: premiumCount,
            }
        };
    }
    async getDashboardStats() {
        const [totalUsers, totalQuestions, pendingQuestions, totalSessions] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.question.count({ where: { isActive: true } }),
            this.prisma.question.count({ where: { status: 'PENDING', isActive: true } }),
            this.prisma.quizSession.count(),
        ]);
        return { totalUsers, totalQuestions, pendingQuestions, totalSessions };
    }
    async getQuestions(page = 1, limit = 50, status, topicId) {
        const skip = (page - 1) * limit;
        const where = {
            isActive: true,
            ...(status ? { status } : {}),
            ...(topicId ? { topicId } : {}),
        };
        const [data, total] = await Promise.all([
            this.prisma.question.findMany({
                where,
                skip,
                take: limit,
                include: {
                    topic: { include: { category: true } },
                    options: { orderBy: { sortOrder: 'asc' } },
                    tags: true,
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.question.count({ where }),
        ]);
        return { data, total, page, limit };
    }
    async createQuestion(dto) {
        return this.questionsService.create(dto);
    }
    async updateQuestion(id, dto) {
        const question = await this.prisma.question.findUnique({
            where: { id },
            include: { options: { orderBy: { sortOrder: 'asc' } } },
        });
        if (!question || !question.isActive) {
            throw new common_1.NotFoundException(`Question #${id} not found`);
        }
        const nextTopicId = dto.topicId ?? question.topicId;
        const nextContent = dto.content ?? question.content;
        const nextDifficulty = dto.difficulty ?? question.difficulty;
        const nextOptions = dto.options ??
            question.options.map((option) => ({
                content: option.content,
                isCorrect: option.isCorrect,
            }));
        this.questionsService.validatePayload({
            content: nextContent,
            topicId: nextTopicId,
            difficulty: nextDifficulty,
            options: nextOptions,
        });
        const contentHash = this.questionsService.getContentHash(nextContent);
        const duplicate = await this.prisma.question.findFirst({
            where: {
                topicId: nextTopicId,
                contentHash,
                id: { not: id },
            },
        });
        if (duplicate) {
            throw new common_1.BadRequestException('Duplicate question detected for this topic');
        }
        return this.prisma.question.update({
            where: { id },
            data: {
                topicId: nextTopicId,
                content: nextContent.trim(),
                contentHash,
                difficulty: nextDifficulty,
                explanation: dto.explanation,
                status: dto.status,
                source: dto.source,
                aiGenerated: dto.aiGenerated,
                ...(dto.options
                    ? {
                        options: {
                            deleteMany: {},
                            create: dto.options.map((option, index) => ({
                                content: option.content.trim(),
                                isCorrect: option.isCorrect,
                                sortOrder: index,
                            })),
                        },
                    }
                    : {}),
            },
            include: {
                options: { orderBy: { sortOrder: 'asc' } },
                topic: true,
            },
        });
    }
    async updateQuestionStatus(id, status) {
        const validStatuses = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED'];
        if (!validStatuses.includes(status)) {
            throw new common_1.BadRequestException('Invalid question status');
        }
        return this.prisma.question.update({
            where: { id },
            data: { status },
        });
    }
    async deleteQuestion(id) {
        return this.prisma.question.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async importCsv(file, topicId) {
        if (!file) {
            throw new common_1.BadRequestException('Import file is required');
        }
        const csvContent = file.buffer.toString('utf-8');
        const parsed = Papa.parse(csvContent, {
            header: true,
            skipEmptyLines: true,
        });
        if (parsed.errors.length > 0) {
            throw new common_1.BadRequestException(parsed.errors.map((error) => error.message).join('; '));
        }
        const rows = parsed.data.map((row) => this.csvRowToQuestion(row));
        return this.importQuestions(rows, topicId, 'CSV', file.originalname);
    }
    async importJson(payload, topicId) {
        const rawRows = Array.isArray(payload)
            ? payload
            : payload?.questions;
        if (!Array.isArray(rawRows)) {
            throw new common_1.BadRequestException('JSON import must be an array or { questions: [] }');
        }
        const rows = rawRows.map((row) => this.jsonRowToQuestion(row));
        return this.importQuestions(rows, topicId, 'JSON', 'admin-json-import');
    }
    async importQuestions(rows, topicId, format, fileName) {
        const topic = await this.prisma.topic.findUnique({ where: { id: topicId } });
        if (!topic || !topic.isActive) {
            throw new common_1.NotFoundException('Topic not found');
        }
        const invalid = [];
        const duplicates = [];
        const validRows = [];
        const seen = new Set();
        for (let index = 0; index < rows.length; index++) {
            const rowNumber = index + 1;
            const dto = rows[index];
            if (!dto) {
                invalid.push({ row: rowNumber, message: 'Row could not be parsed' });
                continue;
            }
            dto.topicId = topicId;
            dto.source = `IMPORT_${format}`;
            dto.status = dto.status ?? 'APPROVED';
            try {
                this.questionsService.validatePayload(dto);
            }
            catch (error) {
                invalid.push({
                    row: rowNumber,
                    message: error instanceof Error ? error.message : 'Invalid question',
                    content: dto.content,
                });
                continue;
            }
            const contentHash = this.questionsService.getContentHash(dto.content);
            if (seen.has(contentHash)) {
                duplicates.push({
                    row: rowNumber,
                    message: 'Duplicate question in import file',
                    content: dto.content,
                });
                continue;
            }
            seen.add(contentHash);
            const existing = await this.prisma.question.findFirst({
                where: { topicId, contentHash },
                select: { id: true },
            });
            if (existing) {
                duplicates.push({
                    row: rowNumber,
                    message: 'Question already exists in this topic',
                    content: dto.content,
                });
                continue;
            }
            validRows.push(dto);
        }
        const batch = await this.prisma.importBatch.create({
            data: {
                topicId,
                fileName,
                format,
                status: validRows.length > 0 ? 'COMPLETED' : 'NO_VALID_ROWS',
                totalRows: rows.length,
                importedRows: 0,
                duplicateRows: duplicates.length,
                invalidRows: invalid.length,
                validation: { invalid, duplicates },
            },
        });
        let imported = 0;
        for (const dto of validRows) {
            try {
                await this.questionsService.create({
                    ...dto,
                    importBatchId: batch.id,
                });
                imported++;
            }
            catch (error) {
                duplicates.push({
                    row: rows.indexOf(dto) + 1,
                    message: error instanceof Error ? error.message : 'Question was not imported',
                    content: dto.content,
                });
            }
        }
        const updatedBatch = await this.prisma.importBatch.update({
            where: { id: batch.id },
            data: {
                importedRows: imported,
                duplicateRows: duplicates.length,
                invalidRows: invalid.length,
                validation: { invalid, duplicates },
            },
        });
        return {
            batchId: updatedBatch.id,
            totalRows: rows.length,
            imported,
            duplicates,
            invalid,
        };
    }
    csvRowToQuestion(row) {
        const value = (names) => {
            const normalized = Object.entries(row).reduce((acc, [key, val]) => {
                acc[key.trim().toLowerCase()] = String(val ?? '').trim();
                return acc;
            }, {});
            for (const name of names) {
                const found = normalized[name.toLowerCase()];
                if (found !== undefined)
                    return found;
            }
            return '';
        };
        const optionValues = [
            value(['option1', 'option a', 'optiona', 'a']),
            value(['option2', 'option b', 'optionb', 'b']),
            value(['option3', 'option c', 'optionc', 'c']),
            value(['option4', 'option d', 'optiond', 'd']),
        ];
        const correctRaw = value([
            'correctoptionindex',
            'correct option index',
            'correctindex',
            'correct',
            'answer',
            'correctanswer',
        ]);
        const correctIndex = this.resolveCorrectIndex(correctRaw, optionValues);
        return {
            topicId: '',
            content: value(['content', 'question', 'prompt']),
            difficulty: this.resolveDifficulty(value(['difficulty'])),
            explanation: value(['explanation', 'rationale']),
            status: this.resolveStatus(value(['status'])),
            options: optionValues
                .filter(Boolean)
                .map((content, index) => ({
                content,
                isCorrect: index === correctIndex,
            })),
        };
    }
    jsonRowToQuestion(row) {
        if (!row || typeof row !== 'object')
            return null;
        const rawOptions = Array.isArray(row.options)
            ? row.options
            : [row.option1, row.option2, row.option3, row.option4].filter(Boolean);
        const optionValues = rawOptions.map((option) => typeof option === 'string' ? option : option?.content);
        const correctIndex = rawOptions.findIndex((option) => option?.isCorrect === true) >= 0
            ? rawOptions.findIndex((option) => option?.isCorrect === true)
            : this.resolveCorrectIndex(row.correctOptionIndex ?? row.correctIndex ?? row.correct ?? row.answer, optionValues);
        return {
            topicId: '',
            content: String(row.content ?? row.question ?? row.prompt ?? '').trim(),
            difficulty: this.resolveDifficulty(row.difficulty),
            explanation: row.explanation ? String(row.explanation).trim() : undefined,
            status: this.resolveStatus(row.status),
            options: optionValues.map((content, index) => ({
                content: String(content ?? '').trim(),
                isCorrect: index === correctIndex,
            })),
        };
    }
    resolveCorrectIndex(raw, options) {
        const normalized = String(raw ?? '').trim();
        if (!normalized)
            return -1;
        const number = Number(normalized);
        if (Number.isInteger(number) && number >= 1 && number <= options.length) {
            return number - 1;
        }
        const letterIndex = ['a', 'b', 'c', 'd', 'e', 'f'].indexOf(normalized.toLowerCase());
        if (letterIndex >= 0 && letterIndex < options.length) {
            return letterIndex;
        }
        return options.findIndex((option) => option.trim().toLowerCase() === normalized.toLowerCase());
    }
    resolveDifficulty(raw) {
        const parsed = Number(raw);
        if (!Number.isFinite(parsed))
            return 2;
        return Math.min(5, Math.max(1, Math.round(parsed)));
    }
    resolveStatus(raw) {
        const status = String(raw ?? '').trim().toUpperCase();
        return ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED'].includes(status)
            ? status
            : 'APPROVED';
    }
    async bulkGenerateAiQuestions(topicName, count) {
        const topic = await this.prisma.topic.findFirst({
            where: { name: topicName, isActive: true },
        });
        let topicId = topic?.id;
        if (!topicId) {
            const category = await this.prisma.category.findFirst({
                where: { isActive: true },
            });
            if (!category) {
                throw new common_1.NotFoundException('No active category is available');
            }
            const newTopic = await this.prisma.topic.create({
                data: {
                    name: topicName,
                    slug: `${topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
                    categoryId: category.id,
                },
            });
            topicId = newTopic.id;
        }
        await this.aiService.generateQuiz({
            topicId,
            topicName,
            questionCount: count,
            difficulty: 2,
        }, 'admin_bulk');
        await this.prisma.question.updateMany({
            where: { topicId, aiGenerated: true },
            data: { status: 'PENDING', source: 'AI' },
        });
        return { success: true, generated: count, topicId };
    }
    async uploadMedia(file) {
        if (!file) {
            throw new common_1.BadRequestException('Media file is required');
        }
        const uploadDir = path.join(process.cwd(), '..', 'frontend', 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
        const filename = `${Date.now()}-${safeName}`;
        fs.writeFileSync(path.join(uploadDir, filename), file.buffer);
        return { url: `/uploads/${filename}` };
    }
    async getCategories(includeInactive = false) {
        return this.prisma.category.findMany({
            where: includeInactive ? {} : { isActive: true },
            include: {
                topics: {
                    include: {
                        _count: {
                            select: {
                                questions: true,
                                quizSessions: true,
                            },
                        },
                    },
                    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
                },
                _count: { select: { topics: true } },
            },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        });
    }
    async createCategory(data) {
        const slug = this.slugify(data.name);
        return this.prisma.category.create({
            data: { ...data, slug },
        });
    }
    async updateCategory(id, data) {
        const current = await this.prisma.category.findUnique({ where: { id } });
        if (!current) {
            throw new common_1.NotFoundException('Category not found');
        }
        const updateData = { ...data };
        if (data.name && data.name !== current.name) {
            updateData.slug = this.slugify(data.name);
        }
        return this.prisma.category.update({
            where: { id },
            data: updateData,
        });
    }
    async deleteCategory(id) {
        return this.prisma.category.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async getTopics(categoryId, includeInactive = false) {
        return this.prisma.topic.findMany({
            where: {
                ...(categoryId ? { categoryId } : {}),
                ...(includeInactive ? {} : { isActive: true }),
            },
            include: {
                category: true,
                _count: {
                    select: {
                        questions: true,
                        quizSessions: true,
                    },
                },
            },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        });
    }
    async createTopic(data) {
        const category = await this.prisma.category.findUnique({
            where: { id: data.categoryId },
        });
        if (!category || !category.isActive) {
            throw new common_1.NotFoundException('Category not found');
        }
        return this.prisma.topic.create({
            data: {
                ...data,
                slug: await this.uniqueTopicSlug(data.name),
            },
        });
    }
    async updateTopic(id, data) {
        const current = await this.prisma.topic.findUnique({ where: { id } });
        if (!current) {
            throw new common_1.NotFoundException('Topic not found');
        }
        const updateData = { ...data };
        if (data.name && data.name !== current.name) {
            updateData.slug = await this.uniqueTopicSlug(data.name, id);
        }
        return this.prisma.topic.update({ where: { id }, data: updateData });
    }
    async deleteTopic(id) {
        return this.prisma.topic.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async getTags() {
        return this.prisma.tag.findMany({ orderBy: { name: 'asc' } });
    }
    async createTag(name) {
        return this.prisma.tag.create({ data: { name } });
    }
    slugify(value) {
        return value
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    async uniqueTopicSlug(name, currentId) {
        const base = this.slugify(name);
        let slug = base;
        let suffix = 2;
        while (await this.prisma.topic.findFirst({
            where: {
                slug,
                ...(currentId ? { id: { not: currentId } } : {}),
            },
        })) {
            slug = `${base}-${suffix}`;
            suffix++;
        }
        return slug;
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AiService,
        questions_service_1.QuestionsService])
], AdminService);
//# sourceMappingURL=admin.service.js.map