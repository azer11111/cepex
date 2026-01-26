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
var MatchmakingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchmakingService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const prisma_service_1 = require("../prisma/prisma.service");
const rxjs_1 = require("rxjs");
let MatchmakingService = MatchmakingService_1 = class MatchmakingService {
    constructor(httpService, prisma) {
        this.httpService = httpService;
        this.prisma = prisma;
        this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
        this.logger = new common_1.Logger(MatchmakingService_1.name);
    }
    async generateMatchesForCompany(companyId) {
        const targetCompany = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!targetCompany)
            return;
        const targetType = await this.prisma.user.findFirst({
            where: { companyId: companyId }
        }).then(u => u?.role);
        const candidateType = targetType === 'EXPORTER' ? 'IMPORTER' : 'EXPORTER';
        const candidates = await this.prisma.company.findMany({
            where: {
                users: {
                    some: {
                        role: candidateType
                    }
                },
                id: { not: companyId }
            },
            include: {
                users: { select: { role: true } }
            }
        });
        const candidateIds = candidates.map(c => c.id);
        const allCompletedDeals = await this.prisma.deal.findMany({
            where: {
                status: 'COMPLETED',
                OR: [
                    { companyId: { in: candidateIds } },
                    { participants: { some: { user: { companyId: { in: candidateIds } } } } }
                ]
            },
            select: {
                companyId: true,
                participants: {
                    select: {
                        user: {
                            select: { companyId: true }
                        }
                    }
                }
            }
        });
        const dealsCountMap = new Map();
        candidateIds.forEach(id => dealsCountMap.set(id, 0));
        allCompletedDeals.forEach(deal => {
            if (deal.companyId && dealsCountMap.has(deal.companyId)) {
                dealsCountMap.set(deal.companyId, (dealsCountMap.get(deal.companyId) || 0) + 1);
            }
            deal.participants.forEach(p => {
                const companyId = p.user?.companyId;
                if (companyId && dealsCountMap.has(companyId)) {
                    dealsCountMap.set(companyId, (dealsCountMap.get(companyId) || 0) + 1);
                }
            });
        });
        const candidatesWithStats = candidates.map(c => ({
            id: c.id,
            name: c.name,
            sector: c.sector,
            location: c.location,
            type: candidateType,
            verificationStatus: c.verificationStatus,
            pastDealsCount: dealsCountMap.get(c.id) || 0
        }));
        const targetPastDeals = await this.prisma.deal.count({
            where: {
                OR: [
                    { companyId: targetCompany.id },
                    { participants: { some: { user: { companyId: targetCompany.id } } } }
                ],
                status: { in: ['COMPLETED'] }
            }
        });
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post(`${this.aiServiceUrl}/match`, {
            target_company: {
                id: targetCompany.id,
                name: targetCompany.name,
                sector: targetCompany.sector,
                location: targetCompany.location,
                type: targetType,
                verificationStatus: targetCompany.verificationStatus,
                pastDealsCount: targetPastDeals
            },
            candidates: candidatesWithStats
        }));
        const matches = response.data.matches;
        for (const match of matches) {
            await this.prisma.match.upsert({
                where: {
                    id: `${targetCompany.id}-${match.company_id}`
                },
                update: { score: match.score },
                create: {
                    companyId: targetCompany.id,
                    matchedCompanyId: match.company_id,
                    score: match.score,
                    status: 'PENDING'
                }
            }).catch(e => {
                return this.prisma.match.create({
                    data: {
                        companyId: targetCompany.id,
                        matchedCompanyId: match.company_id,
                        score: match.score,
                    }
                });
            });
        }
        return matches;
    }
};
exports.MatchmakingService = MatchmakingService;
exports.MatchmakingService = MatchmakingService = MatchmakingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        prisma_service_1.PrismaService])
], MatchmakingService);
//# sourceMappingURL=matching.service.js.map