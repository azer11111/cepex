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
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const prisma_service_1 = require("../prisma/prisma.service");
const rxjs_1 = require("rxjs");
const FormData = require("form-data");
let DocumentsService = class DocumentsService {
    constructor(httpService, prisma) {
        this.httpService = httpService;
        this.prisma = prisma;
        this.aiServiceUrl = 'http://localhost:8000';
    }
    async processOcr(file, companyId) {
        const formData = new FormData();
        formData.append('file', file.buffer, { filename: file.originalname });
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post(`${this.aiServiceUrl}/ocr`, formData, {
            headers: formData.getHeaders(),
        }));
        const ocrResults = response.data;
        const document = await this.prisma.document.create({
            data: {
                companyId,
                type: 'KYC_AUTO_OCR',
                url: `uploads/${file.originalname}`,
                ocrResults: ocrResults,
            },
        });
        return document;
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        prisma_service_1.PrismaService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map