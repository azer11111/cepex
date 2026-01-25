import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email already exists');
        }

        const hashedPassword = await argon2.hash(dto.password);

        let companyId: string | undefined;

        if (dto.companyName && dto.taxId) {
            const company = await this.prisma.company.create({
                data: {
                    name: dto.companyName,
                    taxId: dto.taxId,
                    sector: dto.sector || 'N/A',
                    location: dto.location || 'Tunisia',
                }
            });
            companyId = company.id;
        }

        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                password: hashedPassword,
                firstName: dto.firstName,
                lastName: dto.lastName,
                role: dto.role,
                companyId: companyId,
            },
        });

        return this.generateToken(user.id, user.email, user.role);
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const passwordMatches = await argon2.verify(user.password, dto.password);

        if (!passwordMatches) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.generateToken(user.id, user.email, user.role);
    }

    async generateToken(userId: string, email: string, role: string) {
        const payload = { sub: userId, email, role };
        const token = await this.jwtService.signAsync(payload, {
            expiresIn: '1d',
            secret: process.env.JWT_SECRET,
        });

        return {
            access_token: token,
            user: {
                id: userId,
                email,
                role
            }
        };
    }
}
