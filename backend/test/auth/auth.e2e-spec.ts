import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { TransformInterceptor } from '../../src/common/interceptors/transform.interceptor';
import { GlobalExceptionFilter } from '../../src/common/filters/http-exception.filter';
import { cleanDb } from '../utils/clean-db';

describe('Auth e2e', () => {
  let app: INestApplication;
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient({});
    await prisma.$connect();
    await cleanDb(prisma);

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalInterceptors(new TransformInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());

    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await cleanDb(prisma);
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

    const token: string = loginRes.body?.data?.access_token;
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
