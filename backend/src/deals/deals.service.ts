import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DealStatus } from '@prisma/client';

@Injectable()
export class DealsService {
    constructor(private prisma: PrismaService) { }

    async createDeal(initiatorId: string, partnerCompanyId: string, title: string) {
        const initiator = await this.prisma.user.findUnique({
            where: { id: initiatorId },
            include: { company: true }
        });

        if (!initiator || !initiator.companyId) {
            throw new Error('User must belong to a company to initiate a deal');
        }

        // Check if partner company exists
        const partner = await this.prisma.company.findUnique({
            where: { id: partnerCompanyId }
        });

        if (!partner) {
            throw new Error('Partner company not found');
        }

        // Create the deal
        const deal = await this.prisma.deal.create({
            data: {
                title,
                companyId: initiator.companyId,
                status: DealStatus.NEGOTIATING,
                participants: {
                    create: [
                        { userId: initiatorId },
                    ]
                },
                rooms: {
                    create: {} // Create a negotiation room automatically
                }
            }
        });

        return deal;
    }

    async getMyDeals(userId: string) {
        return this.prisma.deal.findMany({
            where: {
                participants: {
                    some: { userId }
                }
            },
            include: {
                company: true,
                participants: {
                    include: {
                        user: {
                            select: { firstName: true, lastName: true, email: true }
                        }
                    }
                }
            }
        });
    }

    async getDealRoom(dealId: string) {
        return this.prisma.room.findFirst({
            where: { dealId },
            include: {
                events: {
                    orderBy: { createdAt: 'asc' }
                },
                deal: {
                    include: {
                        participants: {
                            include: { user: true }
                        }
                    }
                }
            }
        });
    }
}
