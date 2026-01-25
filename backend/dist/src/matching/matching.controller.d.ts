import { MatchmakingService } from './matching.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class MatchingController {
    private readonly matchmakingService;
    private readonly prisma;
    constructor(matchmakingService: MatchmakingService, prisma: PrismaService);
    getMatches(companyId: string): Promise<({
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
    generateMatches(companyId: string): Promise<any>;
}
