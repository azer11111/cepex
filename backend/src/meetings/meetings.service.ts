import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class MeetingsService {
    constructor(
        private prisma: PrismaService,
        private realtimeGateway: RealtimeGateway,
    ) { }

    async proposeMeeting(dealId: string, startTime: Date, endTime: Date) {
        const proposal = await this.prisma.meetingProposal.create({
            data: {
                dealId,
                startTime,
                endTime,
            },
            include: {
                deal: {
                    include: {
                        participants: {
                            include: { user: true }
                        }
                    }
                }
            }
        });

        // Notify CEPEX agents via RealtimeGateway
        const cepxAgents = await this.prisma.user.findMany({
            where: { role: 'CEPEX_AGENT' }
        });

        for (const agent of cepxAgents) {
            this.realtimeGateway.sendNotification(agent.id, {
                type: 'MEETING_PROPOSED',
                dealId,
                proposalId: proposal.id,
                startTime: proposal.startTime,
                endTime: proposal.endTime,
                dealTitle: proposal.deal.title,
                message: `New meeting proposal for deal: ${proposal.deal.title}`
            });
        }

        // Also create a system notification in the deal feed
        await this.prisma.dealFeed.create({
            data: {
                dealId,
                content: `Meeting proposed: ${new Date(proposal.startTime).toLocaleString()} - ${new Date(proposal.endTime).toLocaleString()}`,
                type: 'SYSTEM'
            }
        });

        return proposal;
    }

    async voteOnMeeting(proposalId: string, userId: string, vote: boolean) {
        // Use transaction to prevent race conditions
        return await this.prisma.$transaction(async (tx) => {
            // Check if user already voted
            const existingVote = await tx.meetingVote.findFirst({
                where: {
                    proposalId,
                    userId
                }
            });

            if (existingVote) {
                throw new Error('User has already voted on this proposal');
            }

            // Get the proposal and deal
            const proposal = await tx.meetingProposal.findUnique({
                where: { id: proposalId },
                include: {
                    deal: {
                        include: {
                            participants: true
                        }
                    },
                    votes: true
                }
            });

            if (!proposal) {
                throw new Error('Proposal not found');
            }

            // Verify user is a deal participant
            const isParticipant = proposal.deal.participants.some(
                p => p.userId === userId
            );

            if (!isParticipant) {
                throw new Error('User is not a participant in this deal');
            }

            // Create the vote
            await tx.meetingVote.create({
                data: {
                    proposalId,
                    userId,
                    vote,
                }
            });

            // Get updated vote count
            const updatedProposal = await tx.meetingProposal.findUnique({
                where: { id: proposalId },
                include: {
                    votes: true,
                    deal: {
                        include: {
                            participants: true
                        }
                    }
                }
            });

            // Check if all participants have voted
            const totalParticipants = updatedProposal.deal.participants.length;
            const totalVotes = updatedProposal.votes.length;

            if (totalVotes >= totalParticipants) {
                // All participants have voted
                const allVotesTrue = updatedProposal.votes.every(v => v.vote === true);

                await tx.meetingProposal.update({
                    where: { id: proposalId },
                    data: {
                        status: allVotesTrue ? 'ACCEPTED' : 'REJECTED'
                    }
                });

                // Update deal status if accepted
                if (allVotesTrue) {
                    await tx.deal.update({
                        where: { id: proposal.dealId },
                        data: { status: 'MEETING_SCHEDULED' }
                    });
                }
            }

            return {
                success: true,
                allVoted: totalVotes >= totalParticipants,
                status: totalVotes >= totalParticipants 
                    ? (updatedProposal.votes.every(v => v.vote) ? 'ACCEPTED' : 'REJECTED')
                    : 'PENDING'
            };
        });
    }

    async getProposals(dealId: string) {
        return this.prisma.meetingProposal.findMany({
            where: { dealId },
            include: {
                votes: {
                    include: {
                        user: { select: { firstName: true, lastName: true } }
                    }
                }
            }
        });
    }

    async getMyMeetings(userId: string) {
        return this.prisma.meetingProposal.findMany({
            where: {
                deal: {
                    participants: {
                        some: { userId }
                    }
                }
            },
            include: {
                deal: {
                    select: { title: true }
                }
            }
        });
    }
}
