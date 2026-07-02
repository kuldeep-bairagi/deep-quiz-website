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
exports.CommunityService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let CommunityService = class CommunityService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createPost(authorId, content, groupId, topicId) {
        return this.prisma.post.create({
            data: { authorId, content, groupId, topicId },
            include: {
                author: { select: { id: true, firstName: true, lastName: true } },
            },
        });
    }
    async getPosts(groupId, limit = 20) {
        return this.prisma.post.findMany({
            where: groupId ? { groupId } : { groupId: null },
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: {
                author: { select: { id: true, firstName: true, lastName: true } },
                _count: { select: { comments: true, likes: true } },
            },
        });
    }
    async createComment(authorId, postId, content) {
        return this.prisma.comment.create({
            data: { authorId, postId, content },
            include: {
                author: { select: { id: true, firstName: true, lastName: true } },
            },
        });
    }
    async getComments(postId) {
        return this.prisma.comment.findMany({
            where: { postId },
            orderBy: { createdAt: 'asc' },
            include: {
                author: { select: { id: true, firstName: true, lastName: true } },
            },
        });
    }
    async createGroup(ownerId, name, description, isPrivate = false) {
        const group = await this.prisma.group.create({
            data: { ownerId, name, description, isPrivate },
        });
        await this.prisma.groupMember.create({
            data: { groupId: group.id, userId: ownerId, role: 'ADMIN' },
        });
        return group;
    }
    async getGroups(userId) {
        if (userId) {
            return this.prisma.group.findMany({
                where: { members: { some: { userId } } },
                include: { _count: { select: { members: true } } },
            });
        }
        return this.prisma.group.findMany({
            where: { isPrivate: false },
            include: { _count: { select: { members: true } } },
            take: 50,
        });
    }
    async joinGroup(userId, groupId) {
        const group = await this.prisma.group.findUnique({
            where: { id: groupId },
        });
        if (!group)
            throw new common_1.NotFoundException('Group not found');
        if (group.isPrivate)
            throw new common_1.BadRequestException('Group is private');
        return this.prisma.groupMember
            .create({
            data: { groupId, userId },
        })
            .catch(() => {
            throw new common_1.BadRequestException('Already a member');
        });
    }
};
exports.CommunityService = CommunityService;
exports.CommunityService = CommunityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CommunityService);
//# sourceMappingURL=community.service.js.map