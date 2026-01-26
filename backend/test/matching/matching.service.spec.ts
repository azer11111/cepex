import { Test } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { of } from 'rxjs';
import { MatchmakingService } from '../../src/matching/matching.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('MatchmakingService (module/unit)', () => {
  let service: MatchmakingService;

  const httpService = {
    post: jest.fn(),
  } as unknown as HttpService;

  const prisma = {
    company: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    user: {
      findFirst: jest.fn(),
    },
    deal: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
    match: {
      upsert: jest.fn(),
      create: jest.fn(),
    },
  } as unknown as PrismaService;

  beforeEach(async () => {
    jest.resetAllMocks();
    process.env.AI_SERVICE_URL = 'http://ai-service.test';

    const moduleRef = await Test.createTestingModule({
      providers: [
        MatchmakingService,
        { provide: HttpService, useValue: httpService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = moduleRef.get(MatchmakingService);
  });

  it('returns undefined when target company does not exist', async () => {
    (prisma.company.findUnique as any).mockResolvedValue(null);

    const res = await service.generateMatchesForCompany('missing');

    expect(res).toBeUndefined();
    expect(httpService.post).not.toHaveBeenCalled();
  });

  it('calls AI service and upserts matches for candidates', async () => {
    (prisma.company.findUnique as any).mockResolvedValue({
      id: 'c1',
      name: 'Target Co',
      sector: 'Food',
      location: 'Tunis',
      verificationStatus: 'VERIFIED',
    });

    (prisma.user.findFirst as any).mockResolvedValue({ role: 'EXPORTER' });

    (prisma.company.findMany as any).mockResolvedValue([
      {
        id: 'c2',
        name: 'Candidate',
        sector: 'Food',
        location: 'Paris',
        verificationStatus: 'VERIFIED',
        users: [{ role: 'IMPORTER' }],
      },
    ]);

    // completed deals batch
    (prisma.deal.findMany as any).mockResolvedValue([]);

    // target past deals
    (prisma.deal.count as any).mockResolvedValue(0);

    (httpService.post as any).mockReturnValue(
      of({
        data: {
          matches: [{ company_id: 'c2', score: 0.82 }],
        },
      }),
    );

    (prisma.match.upsert as any).mockResolvedValue({});

    const matches = await service.generateMatchesForCompany('c1');

    expect(httpService.post).toHaveBeenCalledTimes(1);
    expect(matches).toEqual([{ company_id: 'c2', score: 0.82 }]);

    expect(prisma.match.upsert).toHaveBeenCalledTimes(1);
    const upsertArg = (prisma.match.upsert as any).mock.calls[0][0];
    expect(upsertArg.create).toMatchObject({
      companyId: 'c1',
      matchedCompanyId: 'c2',
      score: 0.82,
      status: 'PENDING',
    });
  });
});
