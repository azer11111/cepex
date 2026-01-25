import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { AtGuard } from '../common/guards/at.guard';

@Controller('meetings')
@UseGuards(AtGuard)
export class MeetingsController {
    constructor(private readonly meetingsService: MeetingsService) { }

    @Post('propose/:dealId')
    async propose(@Param('dealId') dealId: string, @Body() body: { startTime: string, endTime: string }) {
        return this.meetingsService.proposeMeeting(dealId, new Date(body.startTime), new Date(body.endTime));
    }

    @Post('vote/:proposalId')
    async vote(@Param('proposalId') proposalId: string, @Request() req: any, @Body() body: { vote: boolean }) {
        return this.meetingsService.voteOnMeeting(proposalId, req.user.userId, body.vote);
    }

    @Get('deal/:dealId')
    async getProposals(@Param('dealId') dealId: string) {
        return this.meetingsService.getProposals(dealId);
    }

    @Get('my-meetings')
    async getMyMeetings(@Request() req: any) {
        return this.meetingsService.getMyMeetings(req.user.userId);
    }
}
