import { PrismaService } from '../../../prisma/prisma.service';
export declare class CommunityService {
    private prisma;
    constructor(prisma: PrismaService);
    createPost(authorId: string, content: string, groupId?: string, topicId?: string): Promise<{
        author: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        topicId: string | null;
        content: string;
        likesCount: number;
        authorId: string;
        groupId: string | null;
    }>;
    getPosts(groupId?: string, limit?: number): Promise<({
        _count: {
            comments: number;
            likes: number;
        };
        author: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        topicId: string | null;
        content: string;
        likesCount: number;
        authorId: string;
        groupId: string | null;
    })[]>;
    createComment(authorId: string, postId: string, content: string): Promise<{
        author: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        likesCount: number;
        authorId: string;
        postId: string | null;
    }>;
    getComments(postId: string): Promise<({
        author: {
            id: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        likesCount: number;
        authorId: string;
        postId: string | null;
    })[]>;
    createGroup(ownerId: string, name: string, description?: string, isPrivate?: boolean): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        description: string | null;
        isPrivate: boolean;
        ownerId: string;
    }>;
    getGroups(userId?: string): Promise<({
        _count: {
            members: number;
        };
    } & {
        name: string;
        id: string;
        createdAt: Date;
        description: string | null;
        isPrivate: boolean;
        ownerId: string;
    })[]>;
    joinGroup(userId: string, groupId: string): Promise<{
        id: string;
        role: string;
        userId: string;
        groupId: string;
        joinedAt: Date;
    }>;
}
