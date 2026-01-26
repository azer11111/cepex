import { Test } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { of } from 'rxjs';
import { DocumentsService } from '../../src/documents/documents.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('DocumentsService', () => {
  let service: DocumentsService;

  const httpService = {
    post: jest.fn(),
  } as unknown as HttpService;

  const prisma = {
    document: {
      create: jest.fn(),
    },
  } as unknown as PrismaService;

  beforeEach(async () => {
    jest.resetAllMocks();
    process.env.AI_SERVICE_URL = 'http://ai-service.test';

    const moduleRef = await Test.createTestingModule({
      providers: [
        DocumentsService,
        { provide: HttpService, useValue: httpService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = moduleRef.get(DocumentsService);
  });

  it('sends file to AI OCR and stores results', async () => {
    const ocrPayload = {
      full_text: 'Company Name: ACME Tax ID: EXP-TN-001',
      extracted: { company_name: 'ACME', tax_id: 'EXP-TN-001' },
    };

    (httpService.post as any).mockReturnValue(of({ data: ocrPayload }));

    (prisma.document.create as any).mockResolvedValue({
      id: 'd1',
      companyId: 'c1',
      type: 'KYC_AUTO_OCR',
      url: 'uploads/doc.png',
      ocrResults: ocrPayload,
    });

    const file = {
      buffer: Buffer.from('fake'),
      originalname: 'doc.png',
    } as any;

    const res = await service.processOcr(file, 'c1');

    expect(httpService.post).toHaveBeenCalledTimes(1);
    const [url] = (httpService.post as any).mock.calls[0];
    expect(url).toBe('http://ai-service.test/ocr');

    expect(prisma.document.create).toHaveBeenCalledTimes(1);
    const createArg = (prisma.document.create as any).mock.calls[0][0];
    expect(createArg.data).toMatchObject({
      companyId: 'c1',
      type: 'KYC_AUTO_OCR',
      url: 'uploads/doc.png',
    });

    expect(res).toHaveProperty('ocrResults');
  });
});
