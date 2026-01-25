import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { AtGuard } from '../common/guards/at.guard';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(AtGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('stats')
    @ApiOperation({ summary: 'Get dashboard statistics for current user' })
    @ApiResponse({ status: 200, description: 'Dashboard statistics' })
    @ApiResponse({ status: 404, description: 'User or company not found' })
    async getStats(@Request() req: any) {
        return this.dashboardService.getStats(req.user.userId, req.user.role);
    }
}
