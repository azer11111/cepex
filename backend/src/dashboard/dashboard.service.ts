import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    async getStats(userId: string, role: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { company: true }
        });

        if (!user || !user.companyId) return null;

        const activeDeals = await this.prisma.deal.count({
            where: {
                companyId: user.companyId,
                status: 'NEGOTIATING'
            }
        });

        const pendingMatches = await this.prisma.match.count({
            where: {
                companyId: user.companyId,
                status: 'PENDING'
            }
        });

        const recentFeed = await this.prisma.dealFeed.findMany({
            where: {
                deal: { companyId: user.companyId }
            },
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                user: { select: { firstName: true, lastName: true } }
            }
        });

        return {
            activeDeals,
            pendingMatches,
            recentFeed,
            company: user.company
        };
    }
}
