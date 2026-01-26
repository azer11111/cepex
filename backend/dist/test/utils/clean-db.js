"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanDb = cleanDb;
async function cleanDb(prisma) {
    await prisma.roomEvent.deleteMany();
    await prisma.room.deleteMany();
    await prisma.meetingVote.deleteMany();
    await prisma.meetingProposal.deleteMany();
    await prisma.dealFeed.deleteMany();
    await prisma.dealParticipant.deleteMany();
    await prisma.deal.deleteMany();
    await prisma.match.deleteMany();
    await prisma.document.deleteMany();
    await prisma.session.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.user.deleteMany();
    await prisma.company.deleteMany();
}
//# sourceMappingURL=clean-db.js.map