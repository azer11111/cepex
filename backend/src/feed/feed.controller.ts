import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { FeedService } from './feed.service';
import { AtGuard } from '../common/guards/at.guard';

@Controller('feed')
@UseGuards(AtGuard)
export class FeedController {
    constructor(private readonly feedService: FeedService) { }

    @Get('global')
    async getGlobalFeed() {
        return this.feedService.getGlobalFeed();
    }

    @Get('deal/:dealId')
    async getDealFeed(@Param('dealId') dealId: string) {
        return this.feedService.getDealFeed(dealId);
    }
}
