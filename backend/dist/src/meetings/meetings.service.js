"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeetingsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const realtime_gateway_1 = require("../realtime/realtime.gateway");
let MeetingsService = class MeetingsService {
    constructor(prisma, realtimeGateway) {
        this.prisma = prisma;
        this.realtimeGateway = realtimeGateway;
    }
    async proposeMeeting(dealId, startTime, endTime) {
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
        await this.prisma.dealFeed.create({
            data: {
                dealId,
                content: `Meeting proposed: ${new Date(proposal.startTime).toLocaleString()} - ${new Date(proposal.endTime).toLocaleString()}`,
                type: 'SYSTEM'
            }
        });
        return proposal;
    }
    async voteOnMeeting(proposalId, userId, vote) {
        return await this.prisma.$transaction(async (tx) => {
            const existingVote = await tx.meetingVote.findFirst({
                where: {
                    proposalId,
                    userId
                }
            });
            if (existingVote) {
                throw new Error('User has already voted on this proposal');
            }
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
            const isParticipant = proposal.deal.participants.some(p => p.userId === userId);
            if (!isParticipant) {
                throw new Error('User is not a participant in this deal');
            }
            await tx.meetingVote.create({
                data: {
                    proposalId,
                    userId,
                    vote,
                }
            });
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
            const totalParticipants = updatedProposal.deal.participants.length;
            const totalVotes = updatedProposal.votes.length;
            if (totalVotes >= totalParticipants) {
                const allVotesTrue = updatedProposal.votes.every(v => v.vote === true);
                await tx.meetingProposal.update({
                    where: { id: proposalId },
                    data: {
                        status: allVotesTrue ? 'ACCEPTED' : 'REJECTED'
                    }
                });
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
    async getProposals(dealId) {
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
    async getMyMeetings(userId) {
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
};
exports.MeetingsService = MeetingsService;
exports.MeetingsService = MeetingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        realtime_gateway_1.RealtimeGateway])
], MeetingsService);
//# sourceMappingURL=meetings.service.js.map