import {
    Controller,
    Post,
    Sse,
    Param,
    Query,
    UploadedFile,
    UseInterceptors,
    Body,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DocumentsService } from './documents.service';
import { AtGuard } from '../common/guards/at.guard';

@ApiTags('documents')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    @Post('upload-kyc')
    @UseGuards(AtGuard)
    @UseInterceptors(
        FileInterceptor('file', {
            storage: memoryStorage(),
        }),
    )
    @ApiOperation({ summary: 'Upload KYC document for OCR verification' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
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
    })
    @ApiResponse({ status: 201, description: 'Document uploaded and OCR processed' })
    @ApiResponse({ status: 400, description: 'Invalid file or company ID' })
    async uploadKyc(
        @UploadedFile() file: Express.Multer.File,
        @Body('companyId') companyId: string,
    ) {
        return this.documentsService.processOcr(file, companyId);
    }

    @Post('ocr-jobs')
    @UseGuards(AtGuard)
    @UseInterceptors(
        FileInterceptor('file', {
            storage: memoryStorage(),
        }),
    )
    @ApiOperation({ summary: 'Start an async OCR job (stream progress via SSE)' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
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
    })
    @ApiResponse({ status: 201, description: 'OCR job created' })
    async startOcrJob(
        @Request() req: any,
        @UploadedFile() file: Express.Multer.File,
        @Body('companyId') companyId: string,
    ) {
        return this.documentsService.startOcrJob(file, companyId, req.user.userId);
    }

    @Sse('ocr-jobs/:jobId/events')
    @ApiOperation({ summary: 'Stream OCR job progress events (SSE)' })
    async streamOcrJobEvents(
        @Param('jobId') jobId: string,
        @Query('token') token: string,
    ) {
        return this.documentsService.streamOcrJobEvents(jobId, token);
    }
}
