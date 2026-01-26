"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const matching_service_1 = require("../../src/matching/matching.service");
const prisma_service_1 = require("../../src/prisma/prisma.service");
describe('MatchmakingService (module/unit)', () => {
    let service;
    const httpService = {
        post: jest.fn(),
    };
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
    };
    beforeEach(async () => {
        jest.resetAllMocks();
        process.env.AI_SERVICE_URL = 'http://ai-service.test';
        const moduleRef = await testing_1.Test.createTestingModule({
            providers: [
                matching_service_1.MatchmakingService,
                { provide: axios_1.HttpService, useValue: httpService },
                { provide: prisma_service_1.PrismaService, useValue: prisma },
            ],
        }).compile();
        service = moduleRef.get(matching_service_1.MatchmakingService);
    });
    it('returns undefined when target company does not exist', async () => {
        prisma.company.findUnique.mockResolvedValue(null);
        const res = await service.generateMatchesForCompany('missing');
        expect(res).toBeUndefined();
        expect(httpService.post).not.toHaveBeenCalled();
    });
    it('calls AI service and upserts matches for candidates', async () => {
        prisma.company.findUnique.mockResolvedValue({
            id: 'c1',
            name: 'Target Co',
            sector: 'Food',
            location: 'Tunis',
            verificationStatus: 'VERIFIED',
        });
        prisma.user.findFirst.mockResolvedValue({ role: 'EXPORTER' });
        prisma.company.findMany.mockResolvedValue([
            {
                id: 'c2',
                name: 'Candidate',
                sector: 'Food',
                location: 'Paris',
                verificationStatus: 'VERIFIED',
                users: [{ role: 'IMPORTER' }],
            },
        ]);
        prisma.deal.findMany.mockResolvedValue([]);
        prisma.deal.count.mockResolvedValue(0);
        httpService.post.mockReturnValue((0, rxjs_1.of)({
            data: {
                matches: [{ company_id: 'c2', score: 0.82 }],
            },
        }));
        prisma.match.upsert.mockResolvedValue({});
        const matches = await service.generateMatchesForCompany('c1');
        expect(httpService.post).toHaveBeenCalledTimes(1);
        expect(matches).toEqual([{ company_id: 'c2', score: 0.82 }]);
        expect(prisma.match.upsert).toHaveBeenCalledTimes(1);
        const upsertArg = prisma.match.upsert.mock.calls[0][0];
        expect(upsertArg.create).toMatchObject({
            companyId: 'c1',
            matchedCompanyId: 'c2',
            score: 0.82,
            status: 'PENDING',
        });
    });
});
//# sourceMappingURL=matching.service.spec.js.map