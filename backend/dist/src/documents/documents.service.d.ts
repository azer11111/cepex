import { MessageEvent } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
export declare class DocumentsService {
    private readonly httpService;
    private readonly prisma;
    private aiServiceUrl;
    private readonly ocrJobs;
    constructor(httpService: HttpService, prisma: PrismaService);
    processOcr(file: Express.Multer.File, companyId: string): Promise<{
        id: string;
        companyId: string;
        type: string;
        url: string;
        ocrResults: import(".prisma/client").Prisma.JsonValue | null;
        isVerified: boolean;
        createdAt: Date;
    }>;
    startOcrJob(file: Express.Multer.File, companyId: string): Promise<{
        jobId: `${string}-${string}-${string}-${string}-${string}`;
        token: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    streamOcrJobEvents(jobId: string, token: string): import("rxjs").Observable<MessageEvent>;
    private runOcrJob;
    private callAiOcrStreamWithProgress;
}
