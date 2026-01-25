import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MeetingsService {
    constructor(private prisma: PrismaService) { }

    async proposeMeeting(dealId: string, startTime: Date, endTime: Date) {
        return this.prisma.meetingProposal.create({
            data: {
                dealId,
                startTime,
                endTime,
            }
        });
    }

    async voteOnMeeting(proposalId: string, userId: string, vote: boolean) {
        return this.prisma.meetingVote.create({
            data: {
                proposalId,
                userId,
                vote,
            }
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
