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

        // Check if deal already exists between these companies
        const existingDeal = await this.prisma.deal.findFirst({
            where: {
                OR: [
                    {
                        companyId: initiator.companyId,
                        participants: {
                            some: {
                                user: { companyId: partnerCompanyId }
                            }
                        }
                    },
                    {
                        companyId: partnerCompanyId,
                        participants: {
                            some: {
                                user: { companyId: initiator.companyId }
                            }
                        }
                    }
                ],
                status: { in: ['OPEN', 'NEGOTIATING'] }
            }
        });

        if (existingDeal) {
            throw new Error('A deal already exists between these companies');
        }

        // Get all users from partner company
        const partnerUsers = await this.prisma.user.findMany({
            where: { companyId: partnerCompanyId }
        });

        if (partnerUsers.length === 0) {
            throw new Error('Partner company has no users');
        }

        // Create the deal with both companies' users as participants
        const deal = await this.prisma.deal.create({
            data: {
                title,
                companyId: initiator.companyId,
                status: DealStatus.NEGOTIATING,
                participants: {
                    create: [
                        { userId: initiatorId },
                        // Add all partner company users
                        ...partnerUsers.map(user => ({ userId: user.id }))
                    ]
                },
                rooms: {
                    create: {} // Create a negotiation room automatically
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, email: true, firstName: true, lastName: true }
                        }
                    }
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
