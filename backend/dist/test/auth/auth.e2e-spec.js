"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const testing_1 = require("@nestjs/testing");
const client_1 = require("@prisma/client");
const request = require("supertest");
const app_module_1 = require("../../src/app.module");
const transform_interceptor_1 = require("../../src/common/interceptors/transform.interceptor");
const http_exception_filter_1 = require("../../src/common/filters/http-exception.filter");
const clean_db_1 = require("../utils/clean-db");
describe('Auth e2e', () => {
    let app;
    let prisma;
    beforeAll(async () => {
        prisma = new client_1.PrismaClient({});
        await prisma.$connect();
        await (0, clean_db_1.cleanDb)(prisma);
        const moduleRef = await testing_1.Test.createTestingModule({
            imports: [app_module_1.AppModule],
        }).compile();
        app = moduleRef.createNestApplication();
        app.useGlobalPipes(new common_1.ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: { enableImplicitConversion: true },
        }));
        app.useGlobalInterceptors(new transform_interceptor_1.TransformInterceptor());
        app.useGlobalFilters(new http_exception_filter_1.GlobalExceptionFilter());
        await app.init();
    });
    afterAll(async () => {
        await app.close();
        await (0, clean_db_1.cleanDb)(prisma);
        await prisma.$disconnect();
    });
    it('register -> login -> dashboard stats', async () => {
        const email = `e2e_${Date.now()}@cepex.tn`;
        const registerRes = await request(app.getHttpServer())
            .post('/auth/register')
            .send({
            email,
            password: 'password123',
            firstName: 'E2E',
            lastName: 'User',
            role: 'EXPORTER',
            companyName: 'E2E Company',
            taxId: `E2E-${Date.now()}`,
            sector: 'Food & Agriculture',
            location: 'Tunis',
        })
            .expect(201);
        expect(registerRes.body?.data?.access_token).toBeDefined();
        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email, password: 'password123' })
            .expect(200);
        const token = loginRes.body?.data?.access_token;
        expect(token).toBeDefined();
        const statsRes = await request(app.getHttpServer())
            .get('/dashboard/stats')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);
        expect(statsRes.body?.data).toBeDefined();
        expect(statsRes.body.data).toHaveProperty('activeDeals');
        expect(statsRes.body.data).toHaveProperty('pendingMatches');
        expect(statsRes.body.data).toHaveProperty('company');
    });
});
//# sourceMappingURL=auth.e2e-spec.js.map