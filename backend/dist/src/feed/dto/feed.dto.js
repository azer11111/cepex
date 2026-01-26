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
exports.DealIdParamDto = exports.CreateFeedEntryDto = exports.FeedEntryType = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
var FeedEntryType;
(function (FeedEntryType) {
    FeedEntryType["MESSAGE"] = "MESSAGE";
    FeedEntryType["SYSTEM"] = "SYSTEM";
    FeedEntryType["JUSTIFICATION"] = "JUSTIFICATION";
})(FeedEntryType || (exports.FeedEntryType = FeedEntryType = {}));
class CreateFeedEntryDto {
}
exports.CreateFeedEntryDto = CreateFeedEntryDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Deal ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateFeedEntryDto.prototype, "dealId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Feed entry content',
        example: 'Meeting scheduled for tomorrow at 2 PM',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateFeedEntryDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Feed entry type',
        enum: FeedEntryType,
        default: FeedEntryType.MESSAGE,
        required: false,
    }),
    (0, class_validator_1.IsEnum)(FeedEntryType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateFeedEntryDto.prototype, "type", void 0);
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
//# sourceMappingURL=feed.dto.js.map