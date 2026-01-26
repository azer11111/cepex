import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { MatchmakingService } from './matching.service';
import { AtGuard } from '../common/guards/at.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CompanyIdParamDto } from './dto/matching.dto';

@ApiTags('matching')
@ApiBearerAuth()
@Controller('matching')
export class MatchingController {
    constructor(
        private readonly matchmakingService: MatchmakingService,
        private readonly prisma: PrismaService,
    ) { }

    @Get('matches/:companyId')
    @UseGuards(AtGuard)
    @ApiOperation({ summary: 'Get all matches for a company' })
    @ApiParam({ name: 'companyId', description: 'Company ID' })
    @ApiResponse({ status: 200, description: 'List of matches' })
    async getMatches(@Param() params: CompanyIdParamDto) {
        return this.prisma.match.findMany({
            where: {
                OR: [
                    { companyId: params.companyId },
                    { matchedCompanyId: params.companyId }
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
    @ApiOperation({ summary: 'Trigger AI matchmaking for a company' })
    @ApiParam({ name: 'companyId', description: 'Company ID' })
    @ApiResponse({ status: 200, description: 'Matches generated successfully' })
    @ApiResponse({ status: 400, description: 'Invalid company ID' })
    async generateMatches(@Param() params: CompanyIdParamDto) {
        return this.matchmakingService.generateMatchesForCompany(params.companyId);
    }
}
