import {
    Controller,
    Post,
    UploadedFile,
    UseInterceptors,
    Body,
    UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { AtGuard } from '../common/guards/at.guard';

@Controller('documents')
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    @Post('upload-kyc')
    @UseGuards(AtGuard)
    @UseInterceptors(FileInterceptor('file'))
    async uploadKyc(
        @UploadedFile() file: Express.Multer.File,
        @Body('companyId') companyId: string,
    ) {
        return this.documentsService.processOcr(file, companyId);
    }
}
