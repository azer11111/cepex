import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { FeedService } from './feed.service';
import { AtGuard } from '../common/guards/at.guard';
import { CreateFeedEntryDto, DealIdParamDto } from './dto/feed.dto';

@ApiTags('feed')
@ApiBearerAuth()
@Controller('feed')
@UseGuards(AtGuard)
export class FeedController {
    constructor(private readonly feedService: FeedService) { }

    @Get('global')
    @ApiOperation({ summary: 'Get global feed (all deals)' })
    @ApiResponse({ status: 200, description: 'List of feed entries' })
    async getGlobalFeed() {
        return this.feedService.getGlobalFeed();
    }

    @Get('deal/:dealId')
    @ApiOperation({ summary: 'Get feed entries for a specific deal' })
    @ApiParam({ name: 'dealId', description: 'Deal ID' })
    @ApiResponse({ status: 200, description: 'List of deal feed entries' })
    async getDealFeed(@Param() params: DealIdParamDto) {
        return this.feedService.getDealFeed(params.dealId);
    }

    @Post()
    @ApiOperation({ summary: 'Create a new feed entry' })
    @ApiResponse({ status: 201, description: 'Feed entry created' })
    @ApiResponse({ status: 400, description: 'Invalid input' })
    async createFeedEntry(@Body() dto: CreateFeedEntryDto, @Request() req: any) {
        return this.feedService.createFeedEntry(dto.dealId, dto.content, dto.type, req.user.userId);
    }
}
