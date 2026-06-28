import { CommunityService } from '../application/community.service';
export declare class CommunityController {
    private readonly communityService;
    constructor(communityService: CommunityService);
    createPost(req: any, body: {
        content: string;
        groupId?: string;
        topicId?: string;
    }): Promise<{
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
    getPosts(groupId?: string): Promise<({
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
    createComment(req: any, body: {
        postId: string;
        content: string;
    }): Promise<{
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
    createGroup(req: any, body: {
        name: string;
        description?: string;
        isPrivate?: boolean;
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        description: string | null;
        isPrivate: boolean;
        ownerId: string;
    }>;
    getGroups(my?: string, req?: any): Promise<({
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
    joinGroup(req: any, id: string): Promise<{
        id: string;
        role: string;
        userId: string;
        groupId: string;
        joinedAt: Date;
    }>;
}
