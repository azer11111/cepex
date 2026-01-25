"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = require("argon2");
const prisma = new client_1.PrismaClient();
async function main() {
    const password = await argon2.hash('password123');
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
            role: client_1.Role.EXPORTER,
            companyId: exporterCompany.id,
            verificationStatus: 'VERIFIED',
        },
    });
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
            role: client_1.Role.IMPORTER,
            companyId: importerCompany.id,
            verificationStatus: 'VERIFIED',
        },
    });
    await prisma.match.create({
        data: {
            companyId: exporterCompany.id,
            matchedCompanyId: importerCompany.id,
            score: 0.94,
            status: 'VERIFIED',
        },
    });
    const deal = await prisma.deal.create({
        data: {
            title: 'Bulk Organic Extra Virgin Olive Oil Export',
            description: 'Negotiation for 5000L of premium Tunisian olive oil.',
            status: client_1.DealStatus.NEGOTIATING,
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
//# sourceMappingURL=seed.js.map