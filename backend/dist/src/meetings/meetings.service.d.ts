import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
export declare class MeetingsService {
    private prisma;
    private realtimeGateway;
    constructor(prisma: PrismaService, realtimeGateway: RealtimeGateway);
    proposeMeeting(dealId: string, startTime: Date, endTime: Date): Promise<{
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
    } & {
        id: string;
        dealId: string;
        startTime: Date;
        endTime: Date;
        status: string;
        createdAt: Date;
    }>;
    voteOnMeeting(proposalId: string, userId: string, vote: boolean): Promise<{
        success: boolean;
        allVoted: boolean;
        status: string;
    }>;
    getProposals(dealId: string): Promise<({
        votes: ({
            user: {
                firstName: string;
                lastName: string;
            };
        } & {
            id: string;
            proposalId: string;
            userId: string;
            vote: boolean;
            createdAt: Date;
        })[];
    } & {
        id: string;
        dealId: string;
        startTime: Date;
        endTime: Date;
        status: string;
        createdAt: Date;
    })[]>;
    getMyMeetings(userId: string): Promise<({
        deal: {
            title: string;
        };
    } & {
        id: string;
        dealId: string;
        startTime: Date;
        endTime: Date;
        status: string;
        createdAt: Date;
    })[]>;
}
