import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class CommunityService {
  constructor(private prisma: PrismaService) {}

  // --- POSTS ---
  async createPost(
    authorId: string,
    content: string,
    groupId?: string,
    topicId?: string,
  ) {
    return this.prisma.post.create({
      data: { authorId, content, groupId, topicId },
      include: {
        author: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async getPosts(groupId?: string, limit = 20) {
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

  // --- COMMENTS ---
  async createComment(authorId: string, postId: string, content: string) {
    return this.prisma.comment.create({
      data: { authorId, postId, content },
      include: {
        author: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async getComments(postId: string) {
    return this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  // --- GROUPS ---
  async createGroup(
    ownerId: string,
    name: string,
    description?: string,
    isPrivate = false,
  ) {
    const group = await this.prisma.group.create({
      data: { ownerId, name, description, isPrivate },
    });
    // Add owner as admin
    await this.prisma.groupMember.create({
      data: { groupId: group.id, userId: ownerId, role: 'ADMIN' },
    });
    return group;
  }

  async getGroups(userId?: string) {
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

  async joinGroup(userId: string, groupId: string) {
    const group = await this.prisma.group.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException('Group not found');
    if (group.isPrivate) throw new BadRequestException('Group is private');

    return this.prisma.groupMember
      .create({
        data: { groupId, userId },
      })
      .catch(() => {
        throw new BadRequestException('Already a member');
      });
  }
}
