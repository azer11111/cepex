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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProposalIdParamDto = exports.DealIdParamDto = exports.VoteMeetingDto = exports.ProposeMeetingDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class ProposeMeetingDto {
}
exports.ProposeMeetingDto = ProposeMeetingDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Meeting start time (ISO 8601)',
        example: '2026-02-01T10:00:00Z',
    }),
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProposeMeetingDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Meeting end time (ISO 8601)',
        example: '2026-02-01T11:00:00Z',
    }),
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProposeMeetingDto.prototype, "endTime", void 0);
class VoteMeetingDto {
}
exports.VoteMeetingDto = VoteMeetingDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Vote value (true = accept, false = reject)',
        example: true,
    }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Boolean)
], VoteMeetingDto.prototype, "vote", void 0);
class DealIdParamDto {
}
exports.DealIdParamDto = DealIdParamDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Deal ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DealIdParamDto.prototype, "dealId", void 0);
class ProposalIdParamDto {
}
exports.ProposalIdParamDto = ProposalIdParamDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Meeting proposal ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProposalIdParamDto.prototype, "proposalId", void 0);
//# sourceMappingURL=meetings.dto.js.map