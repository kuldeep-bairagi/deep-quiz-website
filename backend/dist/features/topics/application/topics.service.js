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
exports.TopicsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let TopicsService = class TopicsService {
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
    async uniqueSlug(baseName, currentId) {
        const base = this.slugify(baseName);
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
    async create(createTopicDto) {
        const category = await this.prisma.category.findUnique({
            where: { id: createTopicDto.categoryId },
        });
        if (!category || !category.isActive) {
            throw new common_1.NotFoundException('Category not found');
        }
        const duplicate = await this.prisma.topic.findFirst({
            where: {
                categoryId: createTopicDto.categoryId,
                name: createTopicDto.name,
            },
        });
        if (duplicate) {
            throw new common_1.BadRequestException('A topic with this name already exists');
        }
        const slug = await this.uniqueSlug(createTopicDto.name);
        return this.prisma.topic.create({
            data: {
                ...createTopicDto,
                slug,
            },
        });
    }
    async findAll(categoryId) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException(`Topic #${id} not found`);
        }
        return topic;
    }
    async update(id, dto) {
        const topic = await this.prisma.topic.findUnique({ where: { id } });
        if (!topic) {
            throw new common_1.NotFoundException(`Topic #${id} not found`);
        }
        if (dto.categoryId) {
            const category = await this.prisma.category.findUnique({
                where: { id: dto.categoryId },
            });
            if (!category || !category.isActive) {
                throw new common_1.NotFoundException('Category not found');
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
                throw new common_1.BadRequestException('A topic with this name already exists');
            }
        }
        const data = { ...dto };
        if (dto.name && dto.name !== topic.name) {
            data.slug = await this.uniqueSlug(dto.name, id);
        }
        return this.prisma.topic.update({ where: { id }, data });
    }
    async remove(id) {
        const topic = await this.prisma.topic.findUnique({ where: { id } });
        if (!topic) {
            throw new common_1.NotFoundException(`Topic #${id} not found`);
        }
        return this.prisma.topic.update({
            where: { id },
            data: { isActive: false },
        });
    }
};
exports.TopicsService = TopicsService;
exports.TopicsService = TopicsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TopicsService);
//# sourceMappingURL=topics.service.js.map