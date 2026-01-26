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
exports.FeedController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const feed_service_1 = require("./feed.service");
const at_guard_1 = require("../common/guards/at.guard");
const feed_dto_1 = require("./dto/feed.dto");
let FeedController = class FeedController {
    constructor(feedService) {
        this.feedService = feedService;
    }
    async getGlobalFeed() {
        return this.feedService.getGlobalFeed();
    }
    async getDealFeed(params) {
        return this.feedService.getDealFeed(params.dealId);
    }
    async createFeedEntry(dto, req) {
        return this.feedService.createFeedEntry(dto.dealId, dto.content, dto.type, req.user.userId);
    }
};
exports.FeedController = FeedController;
__decorate([
    (0, common_1.Get)('global'),
    (0, swagger_1.ApiOperation)({ summary: 'Get global feed (all deals)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of feed entries' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FeedController.prototype, "getGlobalFeed", null);
__decorate([
    (0, common_1.Get)('deal/:dealId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get feed entries for a specific deal' }),
    (0, swagger_1.ApiParam)({ name: 'dealId', description: 'Deal ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of deal feed entries' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [feed_dto_1.DealIdParamDto]),
    __metadata("design:returntype", Promise)
], FeedController.prototype, "getDealFeed", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new feed entry' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Feed entry created' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [feed_dto_1.CreateFeedEntryDto, Object]),
    __metadata("design:returntype", Promise)
], FeedController.prototype, "createFeedEntry", null);
exports.FeedController = FeedController = __decorate([
    (0, swagger_1.ApiTags)('feed'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('feed'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    __metadata("design:paramtypes", [feed_service_1.FeedService])
], FeedController);
//# sourceMappingURL=feed.controller.js.map