import { CompaniesService } from './companies.service';
import { OnboardCompanyDto } from './dto/companies.dto';
export declare class CompaniesController {
    private readonly companiesService;
    constructor(companiesService: CompaniesService);
    onboard(req: any, dto: OnboardCompanyDto): Promise<{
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
