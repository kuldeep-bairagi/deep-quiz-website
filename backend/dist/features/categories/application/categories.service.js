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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let CategoriesService = class CategoriesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    slugify(value) {
        return value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    async create(createCategoryDto) {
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
    async findOne(idOrSlug) {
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
            throw new common_1.NotFoundException(`Category #${idOrSlug} not found`);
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
                difficulty: t.questions.length > 0
                    ? Math.round(t.questions.reduce((sum, q) => sum + q.difficulty, 0) /
                        t.questions.length)
                    : 1,
            })),
        };
    }
    async update(id, dto) {
        const category = await this.prisma.category.findUnique({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException(`Category #${id} not found`);
        }
        const data = { ...dto };
        if (dto.name && dto.name !== category.name) {
            const slug = this.slugify(dto.name);
            const existing = await this.prisma.category.findFirst({
                where: { slug, id: { not: id } },
            });
            if (existing) {
                throw new common_1.BadRequestException('A category with this name already exists');
            }
            data.slug = slug;
        }
        return this.prisma.category.update({ where: { id }, data });
    }
    async remove(id) {
        const category = await this.prisma.category.findUnique({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException(`Category #${id} not found`);
        }
        return this.prisma.category.update({
            where: { id },
            data: { isActive: false },
        });
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map