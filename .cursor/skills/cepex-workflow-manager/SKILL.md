---
name: cepex-workflow-manager
description: Manage workflows for the CEPEX Marketplace, ensuring supervision logic, AI-OCR triggers, and secure PostgreSQL patterns. Use when modifying the deal room, onboarding flows, or database schemas.
---

# CEPEX Workflow Manager

## Core Principles

### 1. Supervision First
No deal room can exist without:
- A `CEPEX_AGENT` participant in `DealParticipant`, OR
- A `meeting_proposal` record with status `ACCEPTED`

**Enforcement**: Before initializing WebRTC tracks, verify `agent_id` exists in participants or meeting is confirmed.

### 2. Security by Design
- **UUIDs**: All primary keys must use UUIDs (enforced by Prisma schema)
- **Row-Level Security (RLS)**: Enforce RLS policies for `deals` and `documents` tables
- **Audit Trail**: Every status change in `Deal.status` MUST trigger an `AuditLog` entry

### 3. Audit Readiness
When `Deal.status` changes:
```typescript
// Required pattern
await this.prisma.deal.update({
  where: { id: dealId },
  data: { status: newStatus }
});

await this.prisma.auditLog.create({
  data: {
    action: 'DEAL_STATUS_CHANGED',
    entityId: dealId,
    entityType: 'Deal',
    userId: currentUserId,
    details: { from: oldStatus, to: newStatus }
  }
});
```

## Workflow Enforcement

### The Deal Room Loop

When implementing or modifying deal room logic:

1. **Room Event Tracking**:
   - Every "Join/Leave/Record" action must create a `RoomEvent` entry
   - Store event type and metadata in `RoomEvent.data` (JSON)

2. **WebRTC Supervision Check**:
   - Before enabling "Start Recording" button, verify:
     ```typescript
     const hasAgent = await this.prisma.dealParticipant.findFirst({
       where: {
         dealId: deal.id,
         user: { role: 'CEPEX_AGENT' }
       }
     });
     ```
   - OR check for confirmed meeting:
     ```typescript
     const hasMeeting = await this.prisma.meetingProposal.findFirst({
       where: {
         dealId: deal.id,
         status: 'ACCEPTED'
       }
     });
     ```

### The AI-OCR Pipeline

When working on document uploads:

1. **Upload Flow**:
   - Save file to S3/Storage
   - Create `Document` record with `isVerified: false`
   - Emit event to Python OCR microservice

2. **OCR Processing**:
   - Python service processes document (YOLOv8 + EasyOCR)
   - Returns `confidence_score` (0.0 to 1.0)
   - Updates `Document.ocrResults` (JSON)

3. **Flagging Logic**:
   ```typescript
   if (ocrResults.confidence_score < 0.8) {
     await this.prisma.document.update({
       where: { id: documentId },
       data: { isVerified: false }
     });
     
     await this.prisma.company.update({
       where: { id: companyId },
       data: { verificationStatus: 'FLAGGED' }
     });
     
     // Notify CEPEX Agent
     await this.notifyAgent(companyId, documentId);
   }
   ```

## Technical Standards

### Backend
- **Framework**: NestJS with Prisma ORM
- **Enums**: Use Prisma enums for `DealStatus`, `VerificationStatus`, `Role`
- **Database**: PostgreSQL 15+ with UUID primary keys
- **Timestamps**: All tables must have `createdAt` and `updatedAt` (auto-managed by Prisma)

### Frontend
- **Framework**: Angular 17+ with Signals for real-time updates
- **Real-time**: Socket.IO for deal room events
- **WebRTC**: SFU-based (LiveKit or Mediasoup) for supervised recording

### Database Patterns
- Use Prisma migrations for schema changes
- All foreign keys reference UUIDs
- Index frequently queried fields (see `Match` model for example)

## Common Workflow Patterns

### Creating a Deal
```typescript
// 1. Create deal with negotiation room
const deal = await this.prisma.deal.create({
  data: {
    title,
    companyId,
    status: DealStatus.OPEN,
    participants: { create: [{ userId }] },
    rooms: { create: {} } // Auto-create negotiation room
  }
});

// 2. Log creation
await this.prisma.auditLog.create({
  data: {
    action: 'DEAL_CREATED',
    entityId: deal.id,
    entityType: 'Deal',
    userId
  }
});
```

### Updating Deal Status
```typescript
// Always audit status changes
const oldStatus = deal.status;
const updated = await this.prisma.deal.update({
  where: { id: dealId },
  data: { status: newStatus }
});

await this.prisma.auditLog.create({
  data: {
    action: 'DEAL_STATUS_CHANGED',
    entityId: dealId,
    entityType: 'Deal',
    userId: currentUserId,
    details: { from: oldStatus, to: newStatus }
  }
});
```

### Document Upload with OCR
```typescript
// 1. Save document
const document = await this.prisma.document.create({
  data: { companyId, type, url: s3Url, isVerified: false }
});

// 2. Trigger OCR (async)
await this.ocrService.processDocument({
  documentId: document.id,
  filePath: s3Url,
  companyId
});

// 3. OCR service updates document.ocrResults and flags if needed
```

## Validation Checklist

Before committing workflow changes:

- [ ] All `Deal.status` changes create `AuditLog` entries
- [ ] Deal rooms verify CEPEX_AGENT or meeting_proposal before recording
- [ ] Document uploads trigger OCR processing
- [ ] Low confidence OCR (< 0.8) sets `verificationStatus = FLAGGED`
- [ ] All primary keys use UUIDs
- [ ] Tables have `createdAt` and `updatedAt` timestamps
- [ ] Room events are logged for Join/Leave/Record actions

## Additional Resources

- For architectural patterns (WebRTC, OCR pipeline, matchmaking): See [cepex-architecture](../cepex-architecture/SKILL.md)
- For database schema: See `backend/prisma/schema.prisma`
- For project overview: See `BRAIN_FILE.md`
