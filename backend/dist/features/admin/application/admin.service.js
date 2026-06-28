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
const Papa = __importStar(require("papaparse"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let AdminService = class AdminService {
    prisma;
    aiService;
    constructor(prisma, aiService) {
        this.prisma = prisma;
        this.aiService = aiService;
    }
    async getDashboardStats() {
        const [totalUsers, totalQuestions, pendingQuestions, totalSessions] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.question.count(),
            this.prisma.question.count({ where: { status: 'PENDING_APPROVAL' } }),
            this.prisma.quizSession.count()
        ]);
        return { totalUsers, totalQuestions, pendingQuestions, totalSessions };
    }
    async getQuestions(page = 1, limit = 50, status) {
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};
        const [data, total] = await Promise.all([
            this.prisma.question.findMany({
                where,
                skip,
                take: limit,
                include: { topic: true, options: true, tags: true },
                orderBy: { id: 'desc' }
            }),
            this.prisma.question.count({ where })
        ]);
        return { data, total, page, limit };
    }
    async updateQuestionStatus(id, status) {
        return this.prisma.question.update({
            where: { id },
            data: { status }
        });
    }
    async deleteQuestion(id) {
        return this.prisma.question.delete({ where: { id } });
    }
    async importCsv(file, topicId) {
        const csvContent = file.buffer.toString('utf-8');
        const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
        if (parsed.errors.length > 0) {
            throw new common_1.BadRequestException('Invalid CSV format');
        }
        const createdQuestions = [];
        for (const row of parsed.data) {
            const q = await this.prisma.question.create({
                data: {
                    topicId,
                    content: row.Content,
                    explanation: row.Explanation,
                    status: 'DRAFT',
                    options: {
                        create: [
                            { content: row.Option1, isCorrect: parseInt(row.CorrectOptionIndex) === 1 },
                            { content: row.Option2, isCorrect: parseInt(row.CorrectOptionIndex) === 2 },
                            { content: row.Option3, isCorrect: parseInt(row.CorrectOptionIndex) === 3 },
                            { content: row.Option4, isCorrect: parseInt(row.CorrectOptionIndex) === 4 },
                        ]
                    }
                }
            });
            createdQuestions.push(q);
        }
        return { imported: createdQuestions.length };
    }
    async bulkGenerateAiQuestions(topicName, count) {
        const topic = await this.prisma.topic.findFirst({ where: { name: topicName } });
        let tId = topic?.id;
        if (!tId) {
            const cat = await this.prisma.category.findFirst();
            const newTopic = await this.prisma.topic.create({
                data: { name: topicName, slug: topicName.toLowerCase().replace(/ /g, '-'), categoryId: cat.id }
            });
            tId = newTopic.id;
        }
        const aiRes = await this.aiService.generateQuiz({
            topicId: tId,
            topicName: topicName,
            questionCount: count,
            difficulty: 2
        }, 'admin_bulk');
        return { success: true, generated: count };
    }
    async uploadMedia(file) {
        const uploadDir = path.join(process.cwd(), '..', 'frontend', 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        const filename = `${Date.now()}-${file.originalname}`;
        fs.writeFileSync(path.join(uploadDir, filename), file.buffer);
        return { url: `/uploads/${filename}` };
    }
    async getCategories() { return this.prisma.category.findMany({ include: { topics: true } }); }
    async getTags() { return this.prisma.tag.findMany(); }
    async createTag(name) {
        return this.prisma.tag.create({ data: { name } });
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AiService])
], AdminService);
//# sourceMappingURL=admin.service.js.map