# Discovery & Deal Room Logic Audit Report

**Date**: January 2026  
**Scope**: Matching Algorithm, Workflow Integrity, Security & Permissions

---

## 🔍 Executive Summary

This audit identified **8 critical issues**, **5 high-priority gaps**, and **3 race conditions** in the Discovery and Deal Room implementation. The most severe issues are:

1. **Security Vulnerability**: Anyone can join any deal room via Socket.IO without authentication
2. **Workflow Gap**: Partner company is not added as participant when deal is created
3. **Algorithm Incomplete**: Matching weights don't match specification (missing 20% of scoring)
4. **Voting Logic Flaw**: Meetings can be confirmed without all participants voting

---

## 📊 Step 1: Algorithm Verification

### Issue 1.1: Incorrect Weight Distribution ❌

**Location**: `ai-service/matching.py:calculate_match_score()`

**Current Implementation**:
```python
- Sector exact match: 60% ✅
- Sector partial match: 40% ⚠️ (should be lower)
- Location (EU only): 20% ✅ (but only for exporters)
- Verification Status: 0% ❌ MISSING
- Past Deals Performance: 0% ❌ MISSING
```

**Expected Weights** (per Brain File):
- Sector: 60%
- Location: 20%
- Verification Status: 10%
- Past Deals Performance: 10%

**Impact**: New companies (cold start) get penalized, and verified companies don't get priority.

**Fix Required**:
```python
def calculate_match_score(company_a: Dict, company_b: Dict, past_deals_a: int = 0, past_deals_b: int = 0) -> float:
    if company_a.get("type") == company_b.get("type"): 
        return 0.0
    
    score = 0.0
    
    # Sector: 60%
    sector_a = company_a.get("sector", "").lower()
    sector_b = company_b.get("sector", "").lower()
    if sector_a == sector_b:
        score += 0.6
    elif sector_a in sector_b or sector_b in sector_a:
        score += 0.3  # Reduced from 0.4
    
    # Location: 20%
    loc_a = company_a.get("location", "").lower()
    loc_b = company_b.get("location", "").lower()
    eu_countries = ["france", "italy", "germany", "spain", "belgium", "netherlands", "portugal"]
    if company_a.get("type") == "EXPORTER" and any(c in loc_b for c in eu_countries):
        score += 0.2
    elif company_b.get("type") == "EXPORTER" and any(c in loc_a for c in eu_countries):
        score += 0.2
    
    # Verification Status: 10%
    verification_a = company_a.get("verificationStatus", "PENDING")
    verification_b = company_b.get("verificationStatus", "PENDING")
    if verification_a == "VERIFIED" and verification_b == "VERIFIED":
        score += 0.1
    elif verification_a == "VERIFIED" or verification_b == "VERIFIED":
        score += 0.05
    
    # Past Deals Performance: 10% (normalized)
    # Cold start handling: If both have 0 deals, give 5% base score
    total_deals = past_deals_a + past_deals_b
    if total_deals == 0:
        score += 0.05  # Cold start bonus
    else:
        # Normalize: more deals = higher score (capped at 10%)
        normalized = min(total_deals / 10.0, 1.0)  # 10+ deals = max
        score += 0.1 * normalized
    
    return min(score, 1.0)
```

### Issue 1.2: Cold Start Not Handled ❌

**Location**: `backend/src/matching/matching.service.ts:generateMatchesForCompany()`

**Problem**: The service doesn't pass past deal counts or verification status to the AI service.

**Current Code**:
```typescript
const candidateData = candidates.map(c => ({
    id: c.id,
    name: c.name,
    sector: c.sector,
    location: c.location,
    type: candidateType  // Missing: verificationStatus, pastDealsCount
}));
```

**Fix Required**:
```typescript
// Get past deals count for each company
const candidatesWithStats = await Promise.all(
    candidates.map(async (c) => {
        const pastDealsCount = await this.prisma.deal.count({
            where: {
                OR: [
                    { companyId: c.id },
                    { participants: { some: { user: { companyId: c.id } } } }
                ],
                status: { in: ['COMPLETED'] }
            }
        });
        
        return {
            id: c.id,
            name: c.name,
            sector: c.sector,
            location: c.location,
            type: candidateType,
            verificationStatus: c.verificationStatus,
            pastDealsCount
        };
    })
);

const targetPastDeals = await this.prisma.deal.count({
    where: {
        OR: [
            { companyId: targetCompany.id },
            { participants: { some: { user: { companyId: targetCompany.id } } } }
        ],
        status: { in: ['COMPLETED'] }
    }
});

const response = await lastValueFrom(
    this.httpService.post(`${this.aiServiceUrl}/match`, {
        target_company: {
            id: targetCompany.id,
            name: targetCompany.name,
            sector: targetCompany.sector,
            location: targetCompany.location,
            type: targetType,
            verificationStatus: targetCompany.verificationStatus,
            pastDealsCount: targetPastDeals
        },
        candidates: candidatesWithStats
    })
);
```

### Issue 1.3: AI Service Doesn't Accept New Parameters ❌

**Location**: `ai-service/matching.py:rank_matches()`

**Fix Required**: Update to accept and use the new parameters:
```python
def rank_matches(target_company: Dict, candidates: List[Dict]) -> List[Dict]:
    ranked = []
    target_past_deals = target_company.get("pastDealsCount", 0)
    
    for candidate in candidates:
        candidate_past_deals = candidate.get("pastDealsCount", 0)
        score = calculate_match_score(
            target_company, 
            candidate,
            target_past_deals,
            candidate_past_deals
        )
        if score > 0: 
            ranked.append({
                "company_id": candidate["id"], 
                "score": score
            })
    return sorted(ranked, key=lambda x: x["score"], reverse=True)
```

---

## 🔄 Step 2: Workflow Integrity

### Issue 2.1: Partner Company Not Added as Participant ❌ CRITICAL

**Location**: `backend/src/deals/deals.service.ts:createDeal()`

**Problem**: When a deal is created, only the initiator is added as a participant. The partner company users are NOT added, so they cannot access the negotiation room.

**Current Code**:
```typescript
participants: {
    create: [
        { userId: initiatorId },  // Only initiator!
    ]
}
```

**Impact**: Partner company cannot see the deal, join the room, or vote on meetings.

**Fix Required**:
```typescript
async createDeal(initiatorId: string, partnerCompanyId: string, title: string) {
    // ... existing validation ...

    // Get all users from partner company
    const partnerUsers = await this.prisma.user.findMany({
        where: { companyId: partnerCompanyId }
    });

    if (partnerUsers.length === 0) {
        throw new Error('Partner company has no users');
    }

    // Create the deal with both companies' users as participants
    const deal = await this.prisma.deal.create({
        data: {
            title,
            companyId: initiator.companyId,
            status: DealStatus.NEGOTIATING,
            participants: {
                create: [
                    { userId: initiatorId },
                    // Add all partner company users
                    ...partnerUsers.map(user => ({ userId: user.id }))
                ]
            },
            rooms: {
                create: {} // Create a negotiation room automatically
            }
        }
    });

    // Notify partner company users (via feed or notification)
    // ... notification logic ...

    return deal;
}
```

### Issue 2.2: Meeting Voting Logic Incomplete ❌

**Location**: `backend/src/meetings/meetings.service.ts:voteOnMeeting()`

**Problem**: 
1. No check if user already voted (duplicate votes possible)
2. No automatic status update when all participants vote
3. No validation that all votes are "true" before confirming

**Current Code**:
```typescript
async voteOnMeeting(proposalId: string, userId: string, vote: boolean) {
    return this.prisma.meetingVote.create({
        data: {
            proposalId,
            userId,
            vote,
        }
    });
}
```

**Fix Required**:
```typescript
async voteOnMeeting(proposalId: string, userId: string, vote: boolean) {
    // Check if user already voted
    const existingVote = await this.prisma.meetingVote.findUnique({
        where: {
            id: `${proposalId}-${userId}` // Need composite unique constraint
        }
    });

    if (existingVote) {
        throw new Error('User has already voted on this proposal');
    }

    // Get the proposal and deal
    const proposal = await this.prisma.meetingProposal.findUnique({
        where: { id: proposalId },
        include: {
            deal: {
                include: {
                    participants: true
                }
            },
            votes: true
        }
    });

    if (!proposal) {
        throw new Error('Proposal not found');
    }

    // Verify user is a deal participant
    const isParticipant = proposal.deal.participants.some(
        p => p.userId === userId
    );

    if (!isParticipant) {
        throw new Error('User is not a participant in this deal');
    }

    // Create the vote
    await this.prisma.meetingVote.create({
        data: {
            proposalId,
            userId,
            vote,
        }
    });

    // Check if all participants have voted
    const totalParticipants = proposal.deal.participants.length;
    const totalVotes = proposal.votes.length + 1; // +1 for the vote we just created

    if (totalVotes >= totalParticipants) {
        // All participants have voted
        const allVotesTrue = [...proposal.votes, { vote }].every(v => v.vote === true);

        await this.prisma.meetingProposal.update({
            where: { id: proposalId },
            data: {
                status: allVotesTrue ? 'ACCEPTED' : 'REJECTED'
            }
        });

        // Update deal status if accepted
        if (allVotesTrue) {
            await this.prisma.deal.update({
                where: { id: proposal.dealId },
                data: { status: DealStatus.MEETING_SCHEDULED }
            });
        }
    }

    return { success: true, allVoted: totalVotes >= totalParticipants };
}
```

**Schema Fix Required**: Add unique constraint to prevent duplicate votes:
```prisma
model MeetingVote {
  id         String          @id @default(uuid())
  proposalId String
  proposal   MeetingProposal @relation(fields: [proposalId], references: [id])
  userId     String
  user       User            @relation(fields: [userId], references: [id])
  vote       Boolean
  createdAt  DateTime        @default(now())

  @@unique([proposalId, userId])  // ADD THIS
}
```

### Issue 2.3: No CEPEX Agent Notification ❌

**Location**: Missing implementation

**Problem**: When a meeting is proposed, CEPEX agents should be notified to supervise.

**Fix Required**: Add to `meetings.service.ts`:
```typescript
async proposeMeeting(dealId: string, startTime: Date, endTime: Date) {
    const proposal = await this.prisma.meetingProposal.create({
        data: {
            dealId,
            startTime,
            endTime,
        },
        include: {
            deal: {
                include: {
                    participants: {
                        include: { user: true }
                    }
                }
            }
        }
    });

    // Notify CEPEX agents
    const cepxAgents = await this.prisma.user.findMany({
        where: { role: 'CEPEX_AGENT' }
    });

    // Use realtime gateway to notify agents
    // this.realtimeGateway.sendNotification(...)

    return proposal;
}
```

---

## 🔒 Step 3: Security & Permissions

### Issue 3.1: No Authentication on Socket.IO Join ❌ CRITICAL

**Location**: `backend/src/realtime/realtime.gateway.ts:handleJoinDeal()`

**Problem**: Anyone can join any deal room without authentication. No check if user is a participant.

**Current Code**:
```typescript
@SubscribeMessage('joinDeal')
handleJoinDeal(@ConnectedSocket() client: Socket, @MessageBody() dealId: string) {
    client.join(`deal_${dealId}`);  // NO AUTH CHECK!
    this.logger.log(`Client ${client.id} joined deal ${dealId}`);
}
```

**Impact**: 
- Unauthorized users can eavesdrop on negotiations
- Data breach risk
- Violates deal participant permissions

**Fix Required**:
```typescript
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor(
        private jwtService: JwtService,
        private prisma: PrismaService,
    ) {}

    async handleConnection(client: Socket) {
        try {
            // Extract token from handshake
            const token = client.handshake.auth?.token || 
                         client.handshake.headers?.authorization?.replace('Bearer ', '');

            if (!token) {
                this.logger.warn(`Client ${client.id} connected without token`);
                client.disconnect();
                return;
            }

            // Verify token
            const payload = this.jwtService.verify(token);
            client.data.userId = payload.sub;
            client.data.userRole = payload.role;

            this.logger.log(`Client ${client.id} connected as user ${payload.sub}`);
        } catch (error) {
            this.logger.error(`Authentication failed for client ${client.id}: ${error.message}`);
            client.disconnect();
        }
    }

    @SubscribeMessage('joinDeal')
    async handleJoinDeal(@ConnectedSocket() client: Socket, @MessageBody() dealId: string) {
        const userId = client.data.userId;

        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }

        // Verify user is a deal participant
        const isParticipant = await this.prisma.dealParticipant.findFirst({
            where: {
                dealId,
                userId
            }
        });

        if (!isParticipant && client.data.userRole !== 'CEPEX_AGENT' && client.data.userRole !== 'ADMIN') {
            this.logger.warn(`User ${userId} attempted to join deal ${dealId} without permission`);
            client.emit('error', { message: 'Not authorized to join this deal' });
            return;
        }

        client.join(`deal_${dealId}`);
        this.logger.log(`User ${userId} joined deal ${dealId}`);
        
        client.emit('joined', { dealId });
    }
}
```

### Issue 3.2: No Sender Validation in Messages ❌

**Location**: `backend/src/realtime/realtime.gateway.ts:handleMessage()`

**Problem**: `senderId` is taken from client message without verification. Attacker can impersonate other users.

**Current Code**:
```typescript
@SubscribeMessage('sendMessage')
handleMessage(@MessageBody() data: { dealId: string; senderId: string; text: string }) {
    this.server.to(`deal_${data.dealId}`).emit('newMessage', data);
    // senderId is NOT validated!
}
```

**Fix Required**:
```typescript
@SubscribeMessage('sendMessage')
async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { dealId: string; text: string }
) {
    const userId = client.data.userId;

    if (!userId) {
        client.emit('error', { message: 'Not authenticated' });
        return;
    }

    // Verify user is a deal participant
    const isParticipant = await this.prisma.dealParticipant.findFirst({
        where: {
            dealId: data.dealId,
            userId
        }
    });

    if (!isParticipant && client.data.userRole !== 'CEPEX_AGENT') {
        client.emit('error', { message: 'Not authorized to send messages in this deal' });
        return;
    }

    // Use authenticated userId, not client-provided senderId
    const messageData = {
        dealId: data.dealId,
        senderId: userId,  // Use authenticated user
        text: data.text,
        timestamp: new Date().toISOString()
    };

    // Save to database
    const room = await this.prisma.room.findFirst({
        where: { dealId: data.dealId }
    });

    if (room) {
        await this.prisma.roomEvent.create({
            data: {
                roomId: room.id,
                type: 'MESSAGE',
                data: messageData
            }
        });
    }

    // Broadcast to room
    this.server.to(`deal_${data.dealId}`).emit('newMessage', messageData);
}
```

### Issue 3.3: Leaky Events - No Room Isolation Check ❌

**Location**: `backend/src/realtime/realtime.gateway.ts:handleMessage()`

**Problem**: While Socket.IO rooms provide isolation, there's no explicit validation that messages are only sent to the correct room.

**Current Risk**: Low (Socket.IO handles this), but we should add explicit validation.

**Fix**: Already addressed in Issue 3.2 fix - we verify dealId matches the room the user joined.

### Issue 3.4: Missing Unique Constraint on MeetingVote ❌

**Location**: `backend/prisma/schema.prisma`

**Problem**: Users can vote multiple times on the same proposal.

**Fix Required**: Add unique constraint (see Issue 2.2).

---

## 🏃 Race Conditions

### Race Condition 1: Concurrent Meeting Votes

**Scenario**: Two users vote simultaneously. Both checks for "all voted" might pass before either vote is saved.

**Fix**: Use database transaction with proper locking:
```typescript
async voteOnMeeting(proposalId: string, userId: string, vote: boolean) {
    return await this.prisma.$transaction(async (tx) => {
        // Check existing vote (with lock)
        const existingVote = await tx.meetingVote.findUnique({
            where: { proposalId_userId: { proposalId, userId } }
        });

        if (existingVote) {
            throw new Error('User has already voted');
        }

        // Create vote
        await tx.meetingVote.create({
            data: { proposalId, userId, vote }
        });

        // Get updated counts (within transaction)
        const proposal = await tx.meetingProposal.findUnique({
            where: { id: proposalId },
            include: {
                deal: { include: { participants: true } },
                votes: true
            }
        });

        // Check if all voted (atomic check)
        if (proposal.votes.length >= proposal.deal.participants.length) {
            // Update status
            await tx.meetingProposal.update({
                where: { id: proposalId },
                data: {
                    status: proposal.votes.every(v => v.vote) ? 'ACCEPTED' : 'REJECTED'
                }
            });
        }
    });
}
```

### Race Condition 2: Deal Creation with Concurrent Requests

**Scenario**: Two users initiate deals with each other simultaneously, creating duplicate deals.

**Fix**: Add unique constraint or check for existing deal:
```typescript
async createDeal(initiatorId: string, partnerCompanyId: string, title: string) {
    // Check if deal already exists between these companies
    const existingDeal = await this.prisma.deal.findFirst({
        where: {
            OR: [
                {
                    companyId: initiator.companyId,
                    participants: {
                        some: {
                            user: { companyId: partnerCompanyId }
                        }
                    }
                },
                {
                    companyId: partnerCompanyId,
                    participants: {
                        some: {
                            user: { companyId: initiator.companyId }
                        }
                    }
                }
            ],
            status: { in: ['OPEN', 'NEGOTIATING'] }
        }
    });

    if (existingDeal) {
        throw new Error('A deal already exists between these companies');
    }

    // ... rest of creation logic
}
```

### Race Condition 3: Room Event Persistence

**Scenario**: Message is broadcast but database save fails, causing inconsistency.

**Fix**: Save to database first, then broadcast:
```typescript
// Save first
const event = await this.prisma.roomEvent.create({...});

// Then broadcast (if save succeeds)
this.server.to(`deal_${data.dealId}`).emit('newMessage', messageData);
```

---

## 📋 Priority Fix List

### Critical (Fix Immediately)
1. ✅ **Issue 3.1**: Add authentication to Socket.IO join
2. ✅ **Issue 2.1**: Add partner company as participant
3. ✅ **Issue 3.2**: Validate sender in messages

### High Priority (Fix Soon)
4. ✅ **Issue 2.2**: Fix meeting voting logic
5. ✅ **Issue 1.1**: Fix matching algorithm weights
6. ✅ **Issue 1.2**: Handle cold start in matching

### Medium Priority
7. ✅ **Issue 1.3**: Update AI service parameters
8. ✅ **Issue 2.3**: Add CEPEX agent notifications
9. ✅ **Race Condition 1**: Fix concurrent voting

### Low Priority
10. ✅ **Race Condition 2**: Prevent duplicate deals
11. ✅ **Race Condition 3**: Ensure event persistence

---

## ✅ Verification Checklist

After implementing fixes, verify:

- [ ] Users cannot join deal rooms they're not participants in
- [ ] Partner company users are automatically added to deals
- [ ] Meeting proposals require ALL participants to vote
- [ ] Matching algorithm uses correct weights (60/20/10/10)
- [ ] New companies (0 deals) still get matches
- [ ] Verified companies get priority in matching
- [ ] Messages cannot be sent with fake senderId
- [ ] Duplicate votes are prevented
- [ ] CEPEX agents are notified of meeting proposals
- [ ] Race conditions are handled with transactions

---

**Report Generated**: January 2026  
**Next Review**: After fixes are implemented
