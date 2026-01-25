import {
    Controller,
    Post,
    UploadedFile,
    UseInterceptors,
    Body,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { AtGuard } from '../common/guards/at.guard';

@ApiTags('documents')
@ApiBearerAuth()
@Controller('documents')
@UseGuards(AtGuard)
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    @Post('upload-kyc')
    @UseInterceptors(FileInterceptor('file'))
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
}
