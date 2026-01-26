import { MatchmakingService } from './matching.service';
import { PrismaService } from '../prisma/prisma.service';
import { CompanyIdParamDto } from './dto/matching.dto';
export declare class MatchingController {
    private readonly matchmakingService;
    private readonly prisma;
    constructor(matchmakingService: MatchmakingService, prisma: PrismaService);
    getMatches(params: CompanyIdParamDto): Promise<({
        company: {
            id: string;
            name: string;
            sector: string;
            location: string;
        };
        matchedCompany: {
            id: string;
            name: string;
            sector: string;
            location: string;
        };
    } & {
        id: string;
        companyId: string;
        matchedCompanyId: string;
        score: number;
        status: string;
        createdAt: Date;
    })[]>;
    generateMatches(params: CompanyIdParamDto): Promise<any>;
}
