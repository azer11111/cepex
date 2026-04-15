import { ForbiddenException, Injectable, MessageEvent, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { lastValueFrom } from 'rxjs';
import { ReplaySubject } from 'rxjs';
import * as FormData from 'form-data';
import { randomUUID } from 'crypto';

type OcrJobState = 'queued' | 'running' | 'completed' | 'error';

interface OcrJob {
    token: string;
    state: OcrJobState;
    subject: ReplaySubject<MessageEvent>;
}

@Injectable()
export class DocumentsService {
    private aiServiceUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
    private readonly ocrJobs = new Map<string, OcrJob>();

    constructor(
        private readonly httpService: HttpService,
        private readonly prisma: PrismaService,
    ) { }

    async processOcr(file: Express.Multer.File, companyId: string) {
        try {
            const formData = new FormData();
            formData.append('file', file.buffer, { filename: file.originalname });

            const response = await lastValueFrom(
                this.httpService.post(`${this.aiServiceUrl}/ocr`, formData, {
                    headers: formData.getHeaders(),
                }),
            );

            const ocrResults = response.data;

            // Save document record to DB
            const document = await this.prisma.document.create({
                data: {
                    companyId,
                    type: 'KYC_AUTO_OCR',
                    url: `uploads/${file.originalname}`,
                    ocrResults: ocrResults,
                },
            });

            return document;
        } catch (e) {
            throw e;
        }
    }

    async startOcrJob(file: Express.Multer.File, companyId: string, userId: string) {
        const isOwnCompany = await this.prisma.user.findFirst({
            where: {
                id: userId,
                companyId,
            },
            select: { id: true },
        });

        if (!isOwnCompany) {
            throw new ForbiddenException('Not allowed to run OCR for this company');
        }

        const jobId = randomUUID();
        const token = randomUUID();

        const subject = new ReplaySubject<MessageEvent>(100);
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

    streamOcrJobEvents(jobId: string, token: string) {
        const job = this.ocrJobs.get(jobId);
        if (!job) {
            throw new NotFoundException('OCR job not found');
        }

        if (!token || token !== job.token) {
            throw new UnauthorizedException('Invalid OCR stream token');
        }

        return job.subject.asObservable();
    }

    private async runOcrJob(jobId: string, file: Express.Multer.File, companyId: string) {
        const job = this.ocrJobs.get(jobId);
        if (!job) {
            return;
        }

        job.state = 'running';
        job.subject.next({ data: { status: 'started', progress: 5 } });

        try {
            job.subject.next({ data: { status: 'sending_to_ai', progress: 20 } });

            let ocrResults: any | null = null;
            try {
                ocrResults = await this.callAiOcrStreamWithProgress(job, file);
                job.subject.next({ data: { status: 'ai_done', progress: 70 } });
            } catch {
                const formData = new FormData();
                formData.append('file', file.buffer, { filename: file.originalname });

                const response = await lastValueFrom(
                    this.httpService.post(`${this.aiServiceUrl}/ocr`, formData, {
                        headers: formData.getHeaders(),
                    }),
                );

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

            job.state = 'completed';
            job.subject.next({ data: { status: 'completed', progress: 100, document } });
            job.subject.complete();
        } catch (e: any) {
            job.state = 'error';
            job.subject.next({
                data: {
                    status: 'error',
                    progress: 100,
                    message: e?.message || 'OCR job failed',
                },
            });
            job.subject.complete();
        } finally {
            setTimeout(() => {
                this.ocrJobs.delete(jobId);
            }, 5 * 60 * 1000);
        }
    }

    private async callAiOcrStreamWithProgress(job: OcrJob, file: Express.Multer.File) {
        const formData = new FormData();
        formData.append('file', file.buffer, { filename: file.originalname });

        const response = await lastValueFrom(
            this.httpService.post(`${this.aiServiceUrl}/ocr/stream`, formData, {
                headers: formData.getHeaders(),
                responseType: 'stream',
            }),
        );

        const stream: NodeJS.ReadableStream = response.data;
        let buffer = '';
        let pagesTotal: number | null = null;
        let finalResult: any | null = null;

        await new Promise<void>((resolve, reject) => {
            stream.on('data', (chunk: Buffer) => {
                buffer += chunk.toString('utf8');
                const parts = buffer.split('\n\n');
                buffer = parts.pop() || '';

                for (const part of parts) {
                    const lines = part.split('\n');
                    for (const line of lines) {
                        if (!line.startsWith('data:')) continue;
                        const data = line.slice(5).trim();
                        if (!data) continue;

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
                        } catch {
                            // ignore malformed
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
}
