import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { lastValueFrom } from 'rxjs';
import * as FormData from 'form-data';

@Injectable()
export class DocumentsService {
    private aiServiceUrl = 'http://localhost:8000'; // Default FastAPI port

    constructor(
        private readonly httpService: HttpService,
        private readonly prisma: PrismaService,
    ) { }

    async processOcr(file: Express.Multer.File, companyId: string) {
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
                url: `uploads/${file.originalname}`, // In reality, save to S3/Cloud Storage
                ocrResults: ocrResults,
            },
        });

        return document;
    }
}
