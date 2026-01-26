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
const rxjs_2 = require("rxjs");
const FormData = require("form-data");
const crypto_1 = require("crypto");
let DocumentsService = class DocumentsService {
    constructor(httpService, prisma) {
        this.httpService = httpService;
        this.prisma = prisma;
        this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
        this.ocrJobs = new Map();
    }
    async processOcr(file, companyId) {
        try {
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
        catch (e) {
            throw e;
        }
    }
    async startOcrJob(file, companyId) {
        const jobId = (0, crypto_1.randomUUID)();
        const token = (0, crypto_1.randomUUID)();
        const subject = new rxjs_2.ReplaySubject(100);
        this.ocrJobs.set(jobId, {
            token,
            state: 'queued',
            subject,
        });
        subject.next({
            data: { status: 'queued', progress: 0, jobId },
        });
        void this.runOcrJob(jobId, file, companyId);
        return { jobId, token };
    }
    streamOcrJobEvents(jobId, token) {
        const job = this.ocrJobs.get(jobId);
        if (!job) {
            throw new common_1.NotFoundException('OCR job not found');
        }
        if (!token || token !== job.token) {
            throw new common_1.UnauthorizedException('Invalid OCR stream token');
        }
        return job.subject.asObservable();
    }
    async runOcrJob(jobId, file, companyId) {
        const job = this.ocrJobs.get(jobId);
        if (!job) {
            return;
        }
        job.state = 'running';
        job.subject.next({ data: { status: 'started', progress: 5 } });
        try {
            job.subject.next({ data: { status: 'sending_to_ai', progress: 20 } });
            let ocrResults = null;
            try {
                ocrResults = await this.callAiOcrStreamWithProgress(job, file);
                job.subject.next({ data: { status: 'ai_done', progress: 70 } });
            }
            catch {
                const formData = new FormData();
                formData.append('file', file.buffer, { filename: file.originalname });
                const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post(`${this.aiServiceUrl}/ocr`, formData, {
                    headers: formData.getHeaders(),
                }));
                ocrResults = response.data;
                job.subject.next({ data: { status: 'ai_done', progress: 70 } });
            }
            job.subject.next({ data: { status: 'saving', progress: 85 } });
            const document = await this.prisma.document.create({
                data: {
                    companyId,
                    type: 'KYC_AUTO_OCR',
                    url: `uploads/${file.originalname}`,
                    ocrResults: ocrResults,
                },
            });
            await this.prisma.company.update({
                where: { id: companyId },
                data: { verificationStatus: 'VERIFIED' },
            });
            job.state = 'completed';
            job.subject.next({ data: { status: 'completed', progress: 100, document } });
            job.subject.complete();
        }
        catch (e) {
            job.state = 'error';
            job.subject.next({
                data: {
                    status: 'error',
                    progress: 100,
                    message: e?.message || 'OCR job failed',
                },
            });
            job.subject.complete();
        }
        finally {
            setTimeout(() => {
                this.ocrJobs.delete(jobId);
            }, 5 * 60 * 1000);
        }
    }
    async callAiOcrStreamWithProgress(job, file) {
        const formData = new FormData();
        formData.append('file', file.buffer, { filename: file.originalname });
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post(`${this.aiServiceUrl}/ocr/stream`, formData, {
            headers: formData.getHeaders(),
            responseType: 'stream',
        }));
        const stream = response.data;
        let buffer = '';
        let pagesTotal = null;
        let finalResult = null;
        await new Promise((resolve, reject) => {
            stream.on('data', (chunk) => {
                buffer += chunk.toString('utf8');
                const parts = buffer.split('\n\n');
                buffer = parts.pop() || '';
                for (const part of parts) {
                    const lines = part.split('\n');
                    for (const line of lines) {
                        if (!line.startsWith('data:'))
                            continue;
                        const data = line.slice(5).trim();
                        if (!data)
                            continue;
                        try {
                            const payload = JSON.parse(data);
                            if (typeof payload.pages_total === 'number') {
                                pagesTotal = payload.pages_total;
                            }
                            if (payload.status === 'page_started' && pagesTotal) {
                                const page = payload.page;
                                const progress = typeof payload.progress === 'number'
                                    ? payload.progress
                                    : Math.round(20 + (45 * (page / pagesTotal)));
                                job.subject.next({
                                    data: {
                                        status: 'ocr_page_started',
                                        page,
                                        pagesTotal,
                                        progress,
                                    },
                                });
                            }
                            if (payload.status === 'page_done' && pagesTotal) {
                                const page = payload.page;
                                const progress = typeof payload.progress === 'number'
                                    ? payload.progress
                                    : Math.round(20 + (45 * (page / pagesTotal)));
                                job.subject.next({
                                    data: {
                                        status: 'ocr_page_done',
                                        page,
                                        pagesTotal,
                                        progress,
                                    },
                                });
                            }
                            if (payload.status === 'pages' && typeof payload.pages_total === 'number') {
                                pagesTotal = payload.pages_total;
                                job.subject.next({
                                    data: {
                                        status: 'ocr_pages',
                                        pagesTotal,
                                        progress: payload.progress ?? 20,
                                    },
                                });
                            }
                            if (payload.status === 'completed' && payload.result) {
                                finalResult = payload.result;
                                resolve();
                                return;
                            }
                            if (payload.status === 'error') {
                                reject(new Error(payload.message || 'AI stream error'));
                                return;
                            }
                        }
                        catch {
                        }
                    }
                }
            });
            stream.on('error', reject);
            stream.on('end', () => resolve());
        });
        if (!finalResult) {
            throw new Error('AI stream ended without completion');
        }
        return finalResult;
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        prisma_service_1.PrismaService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map