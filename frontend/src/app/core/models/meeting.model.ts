import { User } from './user.model';

export enum MeetingProposalStatus {
    PENDING = 'PENDING',
    ACCEPTED = 'ACCEPTED',
    REJECTED = 'REJECTED'
}

export interface MeetingVote {
    id: string;
    proposalId: string;
    userId: string;
    vote: boolean;
    createdAt: string;
    user: {
        firstName: string;
        lastName: string;
    };
}

export interface MeetingProposal {
    id: string;
    dealId: string;
    startTime: string;
    endTime: string;
    status: MeetingProposalStatus;
    votes: MeetingVote[];
    createdAt: string;
    deal?: {
        title: string;
    };
}
