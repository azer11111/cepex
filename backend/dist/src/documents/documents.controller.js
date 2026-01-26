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
exports.DocumentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const documents_service_1 = require("./documents.service");
const at_guard_1 = require("../common/guards/at.guard");
let DocumentsController = class DocumentsController {
    constructor(documentsService) {
        this.documentsService = documentsService;
    }
    async uploadKyc(file, companyId) {
        return this.documentsService.processOcr(file, companyId);
    }
    async startOcrJob(file, companyId) {
        return this.documentsService.startOcrJob(file, companyId);
    }
    async streamOcrJobEvents(jobId, token) {
        return this.documentsService.streamOcrJobEvents(jobId, token);
    }
};
exports.DocumentsController = DocumentsController;
__decorate([
    (0, common_1.Post)('upload-kyc'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
    })),
    (0, swagger_1.ApiOperation)({ summary: 'Upload KYC document for OCR verification' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
                companyId: {
                    type: 'string',
                    format: 'uuid',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Document uploaded and OCR processed' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid file or company ID' }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "uploadKyc", null);
__decorate([
    (0, common_1.Post)('ocr-jobs'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
    })),
    (0, swagger_1.ApiOperation)({ summary: 'Start an async OCR job (stream progress via SSE)' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
                companyId: {
                    type: 'string',
                    format: 'uuid',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'OCR job created' }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "startOcrJob", null);
__decorate([
    (0, common_1.Sse)('ocr-jobs/:jobId/events'),
    (0, swagger_1.ApiOperation)({ summary: 'Stream OCR job progress events (SSE)' }),
    __param(0, (0, common_1.Param)('jobId')),
    __param(1, (0, common_1.Query)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "streamOcrJobEvents", null);
exports.DocumentsController = DocumentsController = __decorate([
    (0, swagger_1.ApiTags)('documents'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('documents'),
    __metadata("design:paramtypes", [documents_service_1.DocumentsService])
], DocumentsController);
//# sourceMappingURL=documents.controller.js.map