import { MeetingsService } from './meetings.service';
import { ProposeMeetingDto, VoteMeetingDto, DealIdParamDto, ProposalIdParamDto } from './dto/meetings.dto';
export declare class MeetingsController {
    private readonly meetingsService;
    constructor(meetingsService: MeetingsService);
    propose(params: DealIdParamDto, dto: ProposeMeetingDto): Promise<{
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
    vote(params: ProposalIdParamDto, req: any, dto: VoteMeetingDto): Promise<{
        success: boolean;
        allVoted: boolean;
        status: string;
    }>;
    getProposals(params: DealIdParamDto): Promise<({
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
