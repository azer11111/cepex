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
exports.DealsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const deals_service_1 = require("./deals.service");
const at_guard_1 = require("../common/guards/at.guard");
const deals_dto_1 = require("./dto/deals.dto");
let DealsController = class DealsController {
    constructor(dealsService) {
        this.dealsService = dealsService;
    }
    async initiateDeal(req, dto) {
        return this.dealsService.createDeal(req.user.userId, dto.partnerCompanyId, dto.title);
    }
    async getMyDeals(req) {
        return this.dealsService.getMyDeals(req.user.userId);
    }
    async getDealRoom(params) {
        return this.dealsService.getDealRoom(params.dealId);
    }
};
exports.DealsController = DealsController;
__decorate([
    (0, common_1.Post)('initiate'),
    (0, swagger_1.ApiOperation)({ summary: 'Initiate a new deal with a partner company' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Deal created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, deals_dto_1.InitiateDealDto]),
    __metadata("design:returntype", Promise)
], DealsController.prototype, "initiateDeal", null);
__decorate([
    (0, common_1.Get)('my-deals'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all deals for the current user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of user deals' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DealsController.prototype, "getMyDeals", null);
__decorate([
    (0, common_1.Get)('room/:dealId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get deal room details with events' }),
    (0, swagger_1.ApiParam)({ name: 'dealId', description: 'Deal ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Deal room data' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Deal not found' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [deals_dto_1.DealIdParamDto]),
    __metadata("design:returntype", Promise)
], DealsController.prototype, "getDealRoom", null);
exports.DealsController = DealsController = __decorate([
    (0, swagger_1.ApiTags)('deals'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('deals'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    __metadata("design:paramtypes", [deals_service_1.DealsService])
], DealsController);
//# sourceMappingURL=deals.controller.js.map