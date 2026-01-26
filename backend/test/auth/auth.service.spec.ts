import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../../src/auth/auth.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    company: {
      create: jest.fn(),
    },
  } as unknown as PrismaService;

  const jwt = {
    signAsync: jest.fn(),
  } as unknown as JwtService;

  beforeEach(async () => {
    jest.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  it('register should throw ConflictException if email exists', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({ id: 'u1' });

    await expect(
      service.register({
        email: 'x@test.com',
        password: 'password123',
        firstName: 'A',
        lastName: 'B',
        role: 'EXPORTER',
      } as any),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('login should throw UnauthorizedException if user not found', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);

    await expect(
      service.login({ email: 'x@test.com', password: 'password123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('generateToken should return access_token and user payload', async () => {
    (jwt.signAsync as any).mockResolvedValue('token');

    const res = await service.generateToken('u1', 'x@test.com', 'EXPORTER');

    expect(res).toEqual({
      access_token: 'token',
      user: { id: 'u1', email: 'x@test.com', role: 'EXPORTER' },
    });
  });
});
