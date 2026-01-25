import { CompaniesService } from './companies.service';
export declare class CompaniesController {
    private readonly companiesService;
    constructor(companiesService: CompaniesService);
    onboard(req: any, body: any): Promise<{
        id: string;
        name: string;
        taxId: string;
        sector: string;
        location: string;
        verificationStatus: import(".prisma/client").$Enums.VerificationStatus;
        blockchainHash: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getMe(req: any): Promise<{
        id: string;
        name: string;
        taxId: string;
        sector: string;
        location: string;
        verificationStatus: import(".prisma/client").$Enums.VerificationStatus;
        blockchainHash: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
