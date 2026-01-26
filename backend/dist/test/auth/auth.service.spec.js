"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const auth_service_1 = require("../../src/auth/auth.service");
const prisma_service_1 = require("../../src/prisma/prisma.service");
describe('AuthService', () => {
    let service;
    const prisma = {
        user: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
        company: {
            create: jest.fn(),
        },
    };
    const jwt = {
        signAsync: jest.fn(),
    };
    beforeEach(async () => {
        jest.resetAllMocks();
        const moduleRef = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: prisma_service_1.PrismaService, useValue: prisma },
                { provide: jwt_1.JwtService, useValue: jwt },
            ],
        }).compile();
        service = moduleRef.get(auth_service_1.AuthService);
    });
    it('register should throw ConflictException if email exists', async () => {
        prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
        await expect(service.register({
            email: 'x@test.com',
            password: 'password123',
            firstName: 'A',
            lastName: 'B',
            role: 'EXPORTER',
        })).rejects.toBeInstanceOf(common_1.ConflictException);
    });
    it('login should throw UnauthorizedException if user not found', async () => {
        prisma.user.findUnique.mockResolvedValue(null);
        await expect(service.login({ email: 'x@test.com', password: 'password123' })).rejects.toBeInstanceOf(common_1.UnauthorizedException);
    });
    it('generateToken should return access_token and user payload', async () => {
        jwt.signAsync.mockResolvedValue('token');
        const res = await service.generateToken('u1', 'x@test.com', 'EXPORTER');
        expect(res).toEqual({
            access_token: 'token',
            user: { id: 'u1', email: 'x@test.com', role: 'EXPORTER' },
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map