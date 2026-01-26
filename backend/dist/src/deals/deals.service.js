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
exports.DealsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let DealsService = class DealsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createDeal(initiatorId, partnerCompanyId, title) {
        const initiator = await this.prisma.user.findUnique({
            where: { id: initiatorId },
            include: { company: true }
        });
        if (!initiator || !initiator.companyId) {
            throw new Error('User must belong to a company to initiate a deal');
        }
        const partner = await this.prisma.company.findUnique({
            where: { id: partnerCompanyId }
        });
        if (!partner) {
            throw new Error('Partner company not found');
        }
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
        const partnerUsers = await this.prisma.user.findMany({
            where: { companyId: partnerCompanyId }
        });
        if (partnerUsers.length === 0) {
            throw new Error('Partner company has no users');
        }
        const deal = await this.prisma.deal.create({
            data: {
                title,
                companyId: initiator.companyId,
                status: client_1.DealStatus.NEGOTIATING,
                participants: {
                    create: [
                        { userId: initiatorId },
                        ...partnerUsers.map(user => ({ userId: user.id }))
                    ]
                },
                rooms: {
                    create: {}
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
    async getMyDeals(userId) {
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
    async getDealRoom(dealId) {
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
};
exports.DealsService = DealsService;
exports.DealsService = DealsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DealsService);
//# sourceMappingURL=deals.service.js.map