import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { AtGuard } from '../common/guards/at.guard';

@Controller('companies')
@UseGuards(AtGuard)
export class CompaniesController {
    constructor(private readonly companiesService: CompaniesService) { }

    @Post('onboard')
    async onboard(@Request() req: any, @Body() body: any) {
        return this.companiesService.createCompany(req.user.userId, body);
    }

    @Get('me')
    async getMe(@Request() req: any) {
        return this.companiesService.getMyCompany(req.user.userId);
    }
}
