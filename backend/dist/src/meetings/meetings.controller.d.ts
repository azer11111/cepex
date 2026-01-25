import { MeetingsService } from './meetings.service';
export declare class MeetingsController {
    private readonly meetingsService;
    constructor(meetingsService: MeetingsService);
    propose(dealId: string, body: {
        startTime: string;
        endTime: string;
    }): Promise<{
        id: string;
        dealId: string;
        startTime: Date;
        endTime: Date;
        status: string;
        createdAt: Date;
    }>;
    vote(proposalId: string, req: any, body: {
        vote: boolean;
    }): Promise<{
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
    getMyMeetings(req: any): Promise<({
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
