import { PrismaService } from '../prisma/prisma.service';
export declare class FeedService {
    private prisma;
    constructor(prisma: PrismaService);
    createFeedEntry(dealId: string, content: string, type?: string, userId?: string): Promise<{
        id: string;
        dealId: string;
        userId: string | null;
        content: string;
        type: string;
        createdAt: Date;
    }>;
    getGlobalFeed(): Promise<({
        user: {
            firstName: string;
            lastName: string;
        };
        deal: {
            title: string;
        };
    } & {
        id: string;
        dealId: string;
        userId: string | null;
        content: string;
        type: string;
        createdAt: Date;
    })[]>;
    getDealFeed(dealId: string): Promise<({
        user: {
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        dealId: string;
        userId: string | null;
        content: string;
        type: string;
        createdAt: Date;
    })[]>;
}
