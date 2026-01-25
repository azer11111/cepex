import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { MatchmakingService } from './matching.service';
import { AtGuard } from '../common/guards/at.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('matching')
export class MatchingController {
    constructor(
        private readonly matchmakingService: MatchmakingService,
        private readonly prisma: PrismaService,
    ) { }

    @Get('matches/:companyId')
    @UseGuards(AtGuard)
    async getMatches(@Param('companyId') companyId: string) {
        return this.prisma.match.findMany({
            where: {
                OR: [
                    { companyId: companyId },
                    { matchedCompanyId: companyId }
                ]
            },
            include: {
                company: {
                    select: {
                        id: true,
                        name: true,
                        sector: true,
                        location: true,
                    }
                },
                matchedCompany: {
                    select: {
                        id: true,
                        name: true,
                        sector: true,
                        location: true,
                    }
                },
            },
            orderBy: { score: 'desc' },
        });
    }

    @Post('generate/:companyId')
    @UseGuards(AtGuard)
    async generateMatches(@Param('companyId') companyId: string) {
        return this.matchmakingService.generateMatchesForCompany(companyId);
    }
}
