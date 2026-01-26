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
exports.MeetingsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const meetings_service_1 = require("./meetings.service");
const at_guard_1 = require("../common/guards/at.guard");
const meetings_dto_1 = require("./dto/meetings.dto");
let MeetingsController = class MeetingsController {
    constructor(meetingsService) {
        this.meetingsService = meetingsService;
    }
    async propose(params, dto) {
        return this.meetingsService.proposeMeeting(params.dealId, new Date(dto.startTime), new Date(dto.endTime));
    }
    async vote(params, req, dto) {
        return this.meetingsService.voteOnMeeting(params.proposalId, req.user.userId, dto.vote);
    }
    async getProposals(params) {
        return this.meetingsService.getProposals(params.dealId);
    }
    async getMyMeetings(req) {
        return this.meetingsService.getMyMeetings(req.user.userId);
    }
};
exports.MeetingsController = MeetingsController;
__decorate([
    (0, common_1.Post)('propose/:dealId'),
    (0, swagger_1.ApiOperation)({ summary: 'Propose a meeting for a deal' }),
    (0, swagger_1.ApiParam)({ name: 'dealId', description: 'Deal ID' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Meeting proposal created' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input' }),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [meetings_dto_1.DealIdParamDto, meetings_dto_1.ProposeMeetingDto]),
    __metadata("design:returntype", Promise)
], MeetingsController.prototype, "propose", null);
__decorate([
    (0, common_1.Post)('vote/:proposalId'),
    (0, swagger_1.ApiOperation)({ summary: 'Vote on a meeting proposal' }),
    (0, swagger_1.ApiParam)({ name: 'proposalId', description: 'Meeting proposal ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Vote recorded' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Already voted or invalid input' }),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Request)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [meetings_dto_1.ProposalIdParamDto, Object, meetings_dto_1.VoteMeetingDto]),
    __metadata("design:returntype", Promise)
], MeetingsController.prototype, "vote", null);
__decorate([
    (0, common_1.Get)('deal/:dealId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all meeting proposals for a deal' }),
    (0, swagger_1.ApiParam)({ name: 'dealId', description: 'Deal ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of meeting proposals' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [meetings_dto_1.DealIdParamDto]),
    __metadata("design:returntype", Promise)
], MeetingsController.prototype, "getProposals", null);
__decorate([
    (0, common_1.Get)('my-meetings'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all meetings for the current user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of user meetings' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MeetingsController.prototype, "getMyMeetings", null);
exports.MeetingsController = MeetingsController = __decorate([
    (0, swagger_1.ApiTags)('meetings'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('meetings'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    __metadata("design:paramtypes", [meetings_service_1.MeetingsService])
], MeetingsController);
//# sourceMappingURL=meetings.controller.js.map