import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
export declare class MatchmakingService {
    private readonly httpService;
    private readonly prisma;
    private aiServiceUrl;
    private readonly logger;
    constructor(httpService: HttpService, prisma: PrismaService);
    generateMatchesForCompany(companyId: string): Promise<any>;
}
