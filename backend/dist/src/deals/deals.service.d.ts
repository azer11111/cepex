import { PrismaService } from '../prisma/prisma.service';
export declare class DealsService {
    private prisma;
    constructor(prisma: PrismaService);
    createDeal(initiatorId: string, partnerCompanyId: string, title: string): Promise<{
        participants: ({
            user: {
                id: string;
                email: string;
                firstName: string;
                lastName: string;
            };
        } & {
            id: string;
            dealId: string;
            userId: string;
        })[];
    } & {
        id: string;
        title: string;
        description: string | null;
        status: import(".prisma/client").$Enums.DealStatus;
        companyId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getMyDeals(userId: string): Promise<({
        company: {
            id: string;
            name: string;
            taxId: string;
            sector: string;
            location: string;
            verificationStatus: import(".prisma/client").$Enums.VerificationStatus;
            blockchainHash: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
        participants: ({
            user: {
                email: string;
                firstName: string;
                lastName: string;
            };
        } & {
            id: string;
            dealId: string;
            userId: string;
        })[];
    } & {
        id: string;
        title: string;
        description: string | null;
        status: import(".prisma/client").$Enums.DealStatus;
        companyId: string;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getDealRoom(dealId: string): Promise<{
        deal: {
            participants: ({
                user: {
                    id: string;
                    email: string;
                    password: string;
                    firstName: string | null;
                    lastName: string | null;
                    role: import(".prisma/client").$Enums.Role;
                    verificationStatus: import(".prisma/client").$Enums.VerificationStatus;
                    companyId: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                };
            } & {
                id: string;
                dealId: string;
                userId: string;
            })[];
        } & {
            id: string;
            title: string;
            description: string | null;
            status: import(".prisma/client").$Enums.DealStatus;
            companyId: string;
            createdAt: Date;
            updatedAt: Date;
        };
        events: {
            id: string;
            roomId: string;
            type: string;
            data: import(".prisma/client").Prisma.JsonValue;
            createdAt: Date;
        }[];
    } & {
        id: string;
        dealId: string;
        createdAt: Date;
    }>;
}
