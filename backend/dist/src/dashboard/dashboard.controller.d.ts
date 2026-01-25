import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getStats(req: any): Promise<{
        activeDeals: number;
        pendingMatches: number;
        recentFeed: ({
            user: {
                firstName: string;
                lastName: string;
            };
        } & {
            id: string;
            dealId: string;
            userId: string | null;
            content: string;
            type: string;
            createdAt: Date;
        })[];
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
    }>;
}
