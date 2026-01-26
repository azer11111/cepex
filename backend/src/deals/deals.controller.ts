import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { DealsService } from './deals.service';
import { AtGuard } from '../common/guards/at.guard';
import { InitiateDealDto, DealIdParamDto } from './dto/deals.dto';

@ApiTags('deals')
@ApiBearerAuth()
@Controller('deals')
@UseGuards(AtGuard)
export class DealsController {
    constructor(private readonly dealsService: DealsService) { }

    @Post('initiate')
    @ApiOperation({ summary: 'Initiate a new deal with a partner company' })
    @ApiResponse({ status: 201, description: 'Deal created successfully' })
    @ApiResponse({ status: 400, description: 'Invalid input' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async initiateDeal(@Request() req: any, @Body() dto: InitiateDealDto) {
        return this.dealsService.createDeal(req.user.userId, dto.partnerCompanyId, dto.title);
    }

    @Get('my-deals')
    @ApiOperation({ summary: 'Get all deals for the current user' })
    @ApiResponse({ status: 200, description: 'List of user deals' })
    async getMyDeals(@Request() req: any) {
        return this.dealsService.getMyDeals(req.user.userId);
    }

    @Get('room/:dealId')
    @ApiOperation({ summary: 'Get deal room details with events' })
    @ApiParam({ name: 'dealId', description: 'Deal ID' })
    @ApiResponse({ status: 200, description: 'Deal room data' })
    @ApiResponse({ status: 404, description: 'Deal not found' })
    async getDealRoom(@Param() params: DealIdParamDto) {
        return this.dealsService.getDealRoom(params.dealId);
    }
}
