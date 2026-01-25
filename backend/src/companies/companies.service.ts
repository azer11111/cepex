import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CompaniesService {
    constructor(private prisma: PrismaService) { }

    async createCompany(userId: string, data: any) {
        const company = await this.prisma.company.create({
            data: {
                ...data,
                users: {
                    connect: { id: userId }
                }
            }
        });

        // Automatically trigger initial matchmaking
        // In a real app, this might be a background job
        return company;
    }

    async getMyCompany(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { company: true }
        });
        return user?.company;
    }
}
