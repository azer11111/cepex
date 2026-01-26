import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { MeetingsService } from './meetings.service';
import { AtGuard } from '../common/guards/at.guard';
import { ProposeMeetingDto, VoteMeetingDto, DealIdParamDto, ProposalIdParamDto } from './dto/meetings.dto';

@ApiTags('meetings')
@ApiBearerAuth()
@Controller('meetings')
@UseGuards(AtGuard)
export class MeetingsController {
    constructor(private readonly meetingsService: MeetingsService) { }

    @Post('propose/:dealId')
    @ApiOperation({ summary: 'Propose a meeting for a deal' })
    @ApiParam({ name: 'dealId', description: 'Deal ID' })
    @ApiResponse({ status: 201, description: 'Meeting proposal created' })
    @ApiResponse({ status: 400, description: 'Invalid input' })
    async propose(@Param() params: DealIdParamDto, @Body() dto: ProposeMeetingDto) {
        return this.meetingsService.proposeMeeting(params.dealId, new Date(dto.startTime), new Date(dto.endTime));
    }

    @Post('vote/:proposalId')
    @ApiOperation({ summary: 'Vote on a meeting proposal' })
    @ApiParam({ name: 'proposalId', description: 'Meeting proposal ID' })
    @ApiResponse({ status: 200, description: 'Vote recorded' })
    @ApiResponse({ status: 400, description: 'Already voted or invalid input' })
    async vote(@Param() params: ProposalIdParamDto, @Request() req: any, @Body() dto: VoteMeetingDto) {
        return this.meetingsService.voteOnMeeting(params.proposalId, req.user.userId, dto.vote);
    }

    @Get('deal/:dealId')
    @ApiOperation({ summary: 'Get all meeting proposals for a deal' })
    @ApiParam({ name: 'dealId', description: 'Deal ID' })
    @ApiResponse({ status: 200, description: 'List of meeting proposals' })
    async getProposals(@Param() params: DealIdParamDto) {
        return this.meetingsService.getProposals(params.dealId);
    }

    @Get('my-meetings')
    @ApiOperation({ summary: 'Get all meetings for the current user' })
    @ApiResponse({ status: 200, description: 'List of user meetings' })
    async getMyMeetings(@Request() req: any) {
        return this.meetingsService.getMyMeetings(req.user.userId);
    }
}
