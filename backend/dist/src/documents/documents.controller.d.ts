import { DocumentsService } from './documents.service';
export declare class DocumentsController {
    private readonly documentsService;
    constructor(documentsService: DocumentsService);
    uploadKyc(file: Express.Multer.File, companyId: string): Promise<{
        id: string;
        companyId: string;
        type: string;
        url: string;
        ocrResults: import(".prisma/client").Prisma.JsonValue | null;
        isVerified: boolean;
        createdAt: Date;
    }>;
}
