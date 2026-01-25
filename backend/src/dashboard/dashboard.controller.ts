import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AtGuard } from '../common/guards/at.guard';

@Controller('dashboard')
@UseGuards(AtGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('stats')
    async getStats(@Request() req: any) {
        return this.dashboardService.getStats(req.user.userId, req.user.role);
    }
}
