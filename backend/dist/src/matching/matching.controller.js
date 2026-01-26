"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const matching_service_1 = require("./matching.service");
const at_guard_1 = require("../common/guards/at.guard");
const prisma_service_1 = require("../prisma/prisma.service");
const matching_dto_1 = require("./dto/matching.dto");
let MatchingController = class MatchingController {
    constructor(matchmakingService, prisma) {
        this.matchmakingService = matchmakingService;
        this.prisma = prisma;
    }
    async getMatches(params) {
        return this.prisma.match.findMany({
            where: {
                OR: [
                    { companyId: params.companyId },
                    { matchedCompanyId: params.companyId }
                ]
            },
            include: {
                company: {
                    select: {
                        id: true,
                        name: true,
                        sector: true,
                        location: true,
                    }
                },
                matchedCompany: {
                    select: {
                        id: true,
                        name: true,
                        sector: true,
                        location: true,
                    }
                },
            },
            orderBy: { score: 'desc' },
        });
    }
    async generateMatches(params) {
        return this.matchmakingService.generateMatchesForCompany(params.companyId);
    }
};
exports.MatchingController = MatchingController;
__decorate([
    (0, common_1.Get)('matches/:companyId'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get all matches for a company' }),
    (0, swagger_1.ApiParam)({ name: 'companyId', description: 'Company ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of matches' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [matching_dto_1.CompanyIdParamDto]),
    __metadata("design:returntype", Promise)
], MatchingController.prototype, "getMatches", null);
__decorate([
    (0, common_1.Post)('generate/:companyId'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Trigger AI matchmaking for a company' }),
    (0, swagger_1.ApiParam)({ name: 'companyId', description: 'Company ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Matches generated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid company ID' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [matching_dto_1.CompanyIdParamDto]),
    __metadata("design:returntype", Promise)
], MatchingController.prototype, "generateMatches", null);
exports.MatchingController = MatchingController = __decorate([
    (0, swagger_1.ApiTags)('matching'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('matching'),
    __metadata("design:paramtypes", [matching_service_1.MatchmakingService,
        prisma_service_1.PrismaService])
], MatchingController);
//# sourceMappingURL=matching.controller.js.map