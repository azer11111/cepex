"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const documents_service_1 = require("../../src/documents/documents.service");
const prisma_service_1 = require("../../src/prisma/prisma.service");
describe('DocumentsService', () => {
    let service;
    const httpService = {
        post: jest.fn(),
    };
    const prisma = {
        document: {
            create: jest.fn(),
        },
    };
    beforeEach(async () => {
        jest.resetAllMocks();
        process.env.AI_SERVICE_URL = 'http://ai-service.test';
        const moduleRef = await testing_1.Test.createTestingModule({
            providers: [
                documents_service_1.DocumentsService,
                { provide: axios_1.HttpService, useValue: httpService },
                { provide: prisma_service_1.PrismaService, useValue: prisma },
            ],
        }).compile();
        service = moduleRef.get(documents_service_1.DocumentsService);
    });
    it('sends file to AI OCR and stores results', async () => {
        const ocrPayload = {
            full_text: 'Company Name: ACME Tax ID: EXP-TN-001',
            extracted: { company_name: 'ACME', tax_id: 'EXP-TN-001' },
        };
        httpService.post.mockReturnValue((0, rxjs_1.of)({ data: ocrPayload }));
        prisma.document.create.mockResolvedValue({
            id: 'd1',
            companyId: 'c1',
            type: 'KYC_AUTO_OCR',
            url: 'uploads/doc.png',
            ocrResults: ocrPayload,
        });
        const file = {
            buffer: Buffer.from('fake'),
            originalname: 'doc.png',
        };
        const res = await service.processOcr(file, 'c1');
        expect(httpService.post).toHaveBeenCalledTimes(1);
        const [url] = httpService.post.mock.calls[0];
        expect(url).toBe('http://ai-service.test/ocr');
        expect(prisma.document.create).toHaveBeenCalledTimes(1);
        const createArg = prisma.document.create.mock.calls[0][0];
        expect(createArg.data).toMatchObject({
            companyId: 'c1',
            type: 'KYC_AUTO_OCR',
            url: 'uploads/doc.png',
        });
        expect(res).toHaveProperty('ocrResults');
    });
});
//# sourceMappingURL=documents.service.spec.js.map