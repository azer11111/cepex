import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FeedService {
    constructor(private prisma: PrismaService) { }

    async createFeedEntry(dealId: string, content: string, type: string = 'MESSAGE', userId?: string) {
        return this.prisma.dealFeed.create({
            data: {
                dealId,
                content,
                type,
                userId,
            },
        });
    }

    async getGlobalFeed() {
        return this.prisma.dealFeed.findMany({
            take: 50,
            orderBy: { createdAt: 'desc' },
            include: {
                user: { select: { firstName: true, lastName: true } },
                deal: { select: { title: true } },
            },
        });
    }

    async getDealFeed(dealId: string) {
        return this.prisma.dealFeed.findMany({
            where: { dealId },
            orderBy: { createdAt: 'desc' },
            include: {
                user: { select: { firstName: true, lastName: true } },
            },
        });
    }
}
