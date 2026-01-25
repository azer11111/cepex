import { PrismaService } from '../prisma/prisma.service';
export declare class MeetingsService {
    private prisma;
    constructor(prisma: PrismaService);
    proposeMeeting(dealId: string, startTime: Date, endTime: Date): Promise<{
        id: string;
        dealId: string;
        startTime: Date;
        endTime: Date;
        status: string;
        createdAt: Date;
    }>;
    voteOnMeeting(proposalId: string, userId: string, vote: boolean): Promise<{
        id: string;
        proposalId: string;
        userId: string;
        vote: boolean;
        createdAt: Date;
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
