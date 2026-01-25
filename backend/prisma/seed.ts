import { PrismaClient, Role, DealStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
    const password = await argon2.hash('password123');

    // 1. Create Exporter Company & User
    const exporterCompany = await prisma.company.upsert({
        where: { taxId: 'EXP-TN-001' },
        update: {},
        create: {
            name: 'Sahara Olive Oil Co.',
            taxId: 'EXP-TN-001',
            sector: 'Food & Agriculture',
            location: 'Sfax, Tunisia',
            verificationStatus: 'VERIFIED',
        },
    });

    const exporterUser = await prisma.user.upsert({
        where: { email: 'exporter@cepex.tn' },
        update: {},
        create: {
            email: 'exporter@cepex.tn',
            password: password,
            firstName: 'Ahmed',
            lastName: 'Mansour',
            role: Role.EXPORTER,
            companyId: exporterCompany.id,
            verificationStatus: 'VERIFIED',
        },
    });

    // 2. Create Importer Company & User
    const importerCompany = await prisma.company.upsert({
        where: { taxId: 'IMP-FR-002' },
        update: {},
        create: {
            name: 'EuroGourmet Distribution',
            taxId: 'IMP-FR-002',
            sector: 'Food & Agriculture',
            location: 'Marseille, France',
            verificationStatus: 'VERIFIED',
        },
    });

    const importerUser = await prisma.user.upsert({
        where: { email: 'importer@global-trade.fr' },
        update: {},
        create: {
            email: 'importer@global-trade.fr',
            password: password,
            firstName: 'Jean',
            lastName: 'Dupont',
            role: Role.IMPORTER,
            companyId: importerCompany.id,
            verificationStatus: 'VERIFIED',
        },
    });

    // 3. Create AI Match
    await prisma.match.create({
        data: {
            companyId: exporterCompany.id,
            matchedCompanyId: importerCompany.id,
            score: 0.94,
            status: 'VERIFIED',
        },
    });

    // 4. Create a Deal (The connection)
    const deal = await prisma.deal.create({
        data: {
            title: 'Bulk Organic Extra Virgin Olive Oil Export',
            description: 'Negotiation for 5000L of premium Tunisian olive oil.',
            status: DealStatus.NEGOTIATING,
            companyId: exporterCompany.id,
            participants: {
                create: [
                    { userId: exporterUser.id },
                    { userId: importerUser.id },
                ],
            },
            rooms: {
                create: {
                    events: {
                        create: [
                            {
                                type: 'SYSTEM',
                                data: { text: 'Negotiation started by Sahara Olive Oil Co.' },
                            },
                            {
                                type: 'MESSAGE',
                                data: { text: 'Greetings Ahmad, we are interested in your Organic line. What is your current MOQ?' },
                            },
                        ],
                    },
                },
            },
        },
    });

    console.log('Seed completed: Connection created between Exporter and Importer.');
    console.log('Login Exporter: exporter@cepex.tn / password123');
    console.log('Login Importer: importer@global-trade.fr / password123');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
