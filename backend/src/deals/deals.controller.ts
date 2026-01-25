import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { DealsService } from './deals.service';
import { AtGuard } from '../common/guards/at.guard';

@Controller('deals')
@UseGuards(AtGuard)
export class DealsController {
    constructor(private readonly dealsService: DealsService) { }

    @Post('initiate')
    async initiateDeal(@Request() req: any, @Body() body: { partnerCompanyId: string, title: string }) {
        return this.dealsService.createDeal(req.user.userId, body.partnerCompanyId, body.title);
    }

    @Get('my-deals')
    async getMyDeals(@Request() req: any) {
        return this.dealsService.getMyDeals(req.user.userId);
    }

    @Get('room/:dealId')
    async getDealRoom(@Param('dealId') dealId: string) {
        return this.dealsService.getDealRoom(dealId);
    }
}
