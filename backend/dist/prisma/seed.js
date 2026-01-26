"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = require("argon2");
const prisma = new client_1.PrismaClient();
async function main() {
    const password = await argon2.hash('password123');
    console.log('🌱 Starting seed...');
    const exporters = [];
    const exporterDealCounts = [0, 2, 5, 8, 12];
    for (let i = 0; i < 5; i++) {
        const exporterCompany = await prisma.company.upsert({
            where: { taxId: `EXP-TN-${String(i + 1).padStart(3, '0')}` },
            update: {},
            create: {
                name: `Tunisian Exporter ${i + 1}`,
                taxId: `EXP-TN-${String(i + 1).padStart(3, '0')}`,
                sector: i < 2 ? 'Food & Agriculture' : i < 4 ? 'Textiles' : 'Electronics',
                location: i < 2 ? 'Sfax, Tunisia' : i < 4 ? 'Tunis, Tunisia' : 'Sousse, Tunisia',
                verificationStatus: client_1.VerificationStatus.VERIFIED,
            },
        });
        const exporterUser = await prisma.user.upsert({
            where: { email: `exporter${i + 1}@cepex.tn` },
            update: {},
            create: {
                email: `exporter${i + 1}@cepex.tn`,
                password: password,
                firstName: `Ahmed${i + 1}`,
                lastName: `Mansour${i + 1}`,
                role: client_1.Role.EXPORTER,
                companyId: exporterCompany.id,
                verificationStatus: client_1.VerificationStatus.VERIFIED,
            },
        });
        exporters.push({ company: exporterCompany, user: exporterUser, dealCount: exporterDealCounts[i] });
    }
    const importers = [];
    const importerDealCounts = [0, 1, 4, 7, 10];
    const locations = ['Marseille, France', 'Paris, France', 'Berlin, Germany', 'Madrid, Spain', 'Rome, Italy'];
    const sectors = ['Food & Agriculture', 'Textiles', 'Electronics', 'Food & Agriculture', 'Textiles'];
    for (let i = 0; i < 5; i++) {
        const importerCompany = await prisma.company.upsert({
            where: { taxId: `IMP-EU-${String(i + 1).padStart(3, '0')}` },
            update: {},
            create: {
                name: `European Importer ${i + 1}`,
                taxId: `IMP-EU-${String(i + 1).padStart(3, '0')}`,
                sector: sectors[i],
                location: locations[i],
                verificationStatus: client_1.VerificationStatus.VERIFIED,
            },
        });
        const importerUser = await prisma.user.upsert({
            where: { email: `importer${i + 1}@global-trade.eu` },
            update: {},
            create: {
                email: `importer${i + 1}@global-trade.eu`,
                password: password,
                firstName: `Jean${i + 1}`,
                lastName: `Dupont${i + 1}`,
                role: client_1.Role.IMPORTER,
                companyId: importerCompany.id,
                verificationStatus: client_1.VerificationStatus.VERIFIED,
            },
        });
        importers.push({ company: importerCompany, user: importerUser, dealCount: importerDealCounts[i] });
    }
    for (let i = 0; i < exporters[1].dealCount; i++) {
        await prisma.deal.create({
            data: {
                title: `Completed Deal ${i + 1} - Exporter 2`,
                status: client_1.DealStatus.COMPLETED,
                companyId: exporters[1].company.id,
                participants: {
                    create: [
                        { userId: exporters[1].user.id },
                        { userId: importers[i % importers.length].user.id },
                    ],
                },
            },
        });
    }
    for (let i = 0; i < exporters[2].dealCount; i++) {
        await prisma.deal.create({
            data: {
                title: `Completed Deal ${i + 1} - Exporter 3`,
                status: client_1.DealStatus.COMPLETED,
                companyId: exporters[2].company.id,
                participants: {
                    create: [
                        { userId: exporters[2].user.id },
                        { userId: importers[i % importers.length].user.id },
                    ],
                },
            },
        });
    }
    for (let i = 0; i < exporters[3].dealCount; i++) {
        await prisma.deal.create({
            data: {
                title: `Completed Deal ${i + 1} - Exporter 4`,
                status: client_1.DealStatus.COMPLETED,
                companyId: exporters[3].company.id,
                participants: {
                    create: [
                        { userId: exporters[3].user.id },
                        { userId: importers[i % importers.length].user.id },
                    ],
                },
            },
        });
    }
    for (let i = 0; i < exporters[4].dealCount; i++) {
        await prisma.deal.create({
            data: {
                title: `Completed Deal ${i + 1} - Exporter 5`,
                status: client_1.DealStatus.COMPLETED,
                companyId: exporters[4].company.id,
                participants: {
                    create: [
                        { userId: exporters[4].user.id },
                        { userId: importers[i % importers.length].user.id },
                    ],
                },
            },
        });
    }
    for (let i = 0; i < importers.length; i++) {
        for (let j = 0; j < importerDealCounts[i]; j++) {
            await prisma.deal.create({
                data: {
                    title: `Completed Deal ${j + 1} - Importer ${i + 1}`,
                    status: client_1.DealStatus.COMPLETED,
                    companyId: importers[i].company.id,
                    participants: {
                        create: [
                            { userId: importers[i].user.id },
                            { userId: exporters[j % exporters.length].user.id },
                        ],
                    },
                },
            });
        }
    }
    const cepxAgent = await prisma.user.upsert({
        where: { email: 'agent@cepex.tn' },
        update: {},
        create: {
            email: 'agent@cepex.tn',
            password: password,
            firstName: 'CEPEX',
            lastName: 'Agent',
            role: client_1.Role.CEPEX_AGENT,
            verificationStatus: client_1.VerificationStatus.VERIFIED,
        },
    });
    const activeDeal = await prisma.deal.create({
        data: {
            title: 'Sample Active Deal - Olive Oil Export',
            description: 'Negotiation for 5000L of premium Tunisian olive oil.',
            status: client_1.DealStatus.NEGOTIATING,
            companyId: exporters[0].company.id,
            participants: {
                create: [
                    { userId: exporters[0].user.id },
                    { userId: importers[0].user.id },
                ],
            },
            rooms: {
                create: {
                    events: {
                        create: [
                            {
                                type: 'SYSTEM',
                                data: { text: 'Negotiation started' },
                            },
                            {
                                type: 'MESSAGE',
                                data: { text: 'Greetings! We are interested in your products.' },
                            },
                        ],
                    },
                },
            },
        },
    });
    await prisma.match.create({
        data: {
            companyId: exporters[0].company.id,
            matchedCompanyId: importers[0].company.id,
            score: 0.94,
            status: 'PENDING',
        },
    });
    console.log('✅ Seed completed successfully!');
    console.log('\n📊 Created:');
    console.log(`   - 5 Verified Exporters (deal counts: ${exporterDealCounts.join(', ')})`);
    console.log(`   - 5 Verified Importers (deal counts: ${importerDealCounts.join(', ')})`);
    console.log('   - 1 CEPEX Agent');
    console.log('   - Multiple completed deals for testing matching algorithm');
    console.log('   - 1 Active deal for testing');
    console.log('\n🔑 Login Credentials:');
    console.log('   Exporters: exporter1@cepex.tn through exporter5@cepex.tn / password123');
    console.log('   Importers: importer1@global-trade.eu through importer5@global-trade.eu / password123');
    console.log('   CEPEX Agent: agent@cepex.tn / password123');
    console.log('\n🧪 Test the matching algorithm:');
    console.log('   - Exporter 1 (0 deals) should still get matches (cold start handling)');
    console.log('   - Exporter 5 (12 deals) should get higher scores (performance bonus)');
    console.log('   - All companies are VERIFIED (should get verification bonus)');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map