import { PrismaService } from '../prisma/prisma.service';
export declare class CompaniesService {
    private prisma;
    constructor(prisma: PrismaService);
    createCompany(userId: string, data: any): Promise<{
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
    getMyCompany(userId: string): Promise<{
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
