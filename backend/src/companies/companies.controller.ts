import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { AtGuard } from '../common/guards/at.guard';
import { OnboardCompanyDto } from './dto/companies.dto';

@ApiTags('companies')
@ApiBearerAuth()
@Controller('companies')
@UseGuards(AtGuard)
export class CompaniesController {
    constructor(private readonly companiesService: CompaniesService) { }

    @Post('onboard')
    @ApiOperation({ summary: 'Onboard a company for the current user' })
    @ApiResponse({ status: 201, description: 'Company created successfully' })
    @ApiResponse({ status: 400, description: 'Invalid input' })
    async onboard(@Request() req: any, @Body() dto: OnboardCompanyDto) {
        return this.companiesService.createCompany(req.user.userId, dto);
    }

    @Get('me')
    @ApiOperation({ summary: 'Get current user company information' })
    @ApiResponse({ status: 200, description: 'Company data' })
    @ApiResponse({ status: 404, description: 'Company not found' })
    async getMe(@Request() req: any) {
        return this.companiesService.getMyCompany(req.user.userId);
    }
}
