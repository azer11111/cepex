import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class MatchmakingService {
    private aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    private readonly logger = new Logger(MatchmakingService.name);

    constructor(
        private readonly httpService: HttpService,
        private readonly prisma: PrismaService,
    ) { }

    async generateMatchesForCompany(companyId: string) {
        const targetCompany = await this.prisma.company.findUnique({
            where: { id: companyId },
        });

        if (!targetCompany) return;

        // Get potential candidates (opposite type)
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

        // Get past deals count and verification status for each candidate
        const candidatesWithStats = await Promise.all(
            candidates.map(async (c) => {
                const pastDealsCount = await this.prisma.deal.count({
                    where: {
                        OR: [
                            { companyId: c.id },
                            { participants: { some: { user: { companyId: c.id } } } }
                        ],
                        status: { in: ['COMPLETED'] }
                    }
                });
                
                return {
                    id: c.id,
                    name: c.name,
                    sector: c.sector,
                    location: c.location,
                    type: candidateType,
                    verificationStatus: c.verificationStatus,
                    pastDealsCount
                };
            })
        );

        // Get target company's past deals count
        const targetPastDeals = await this.prisma.deal.count({
            where: {
                OR: [
                    { companyId: targetCompany.id },
                    { participants: { some: { user: { companyId: targetCompany.id } } } }
                ],
                status: { in: ['COMPLETED'] }
            }
        });

        const response = await lastValueFrom(
            this.httpService.post(`${this.aiServiceUrl}/match`, {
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
            })
        );

        const matches = response.data.matches;

        // Save matches to DB
        for (const match of matches) {
            await this.prisma.match.upsert({
                where: {
                    id: `${targetCompany.id}-${match.company_id}` // Custom composite ID or just create new
                },
                update: { score: match.score },
                create: {
                    companyId: targetCompany.id,
                    matchedCompanyId: match.company_id,
                    score: match.score,
                    status: 'PENDING'
                }
            }).catch(e => {
                // fallback if unique constraint on ID fails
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
}
