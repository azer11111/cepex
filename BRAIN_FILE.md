# CEPEX Marketplace Brain File (Master)

## 1️⃣ Project Overview

**Name:** CEPEX Marketplace

**Purpose:** Match Tunisian exporters with importers worldwide, with CEPEX supervision.

**Scope:**
- User authentication & onboarding
- Fraud prevention using OCR & AI
- Deal matchmaking & negotiation
- Supervised deal rooms with recording
- Calendar-based meeting scheduling
- Social feed for justifications & communications
- Discovery & AI-powered matching

**Goal:** Jury-ready working prototype, secure, scalable, AI-powered.

---

## 2️⃣ User Roles & Auth

### Roles
- **Exporter**: Tunisian companies exporting goods/services
- **Importer**: International companies importing from Tunisia
- **CEPEX Agent**: Supervises deals, verifies documents, hosts meetings
- **Admin**: System administration

### Authentication
- **JWT** + hashed passwords (using Argon2)
- Optional **2FA** via phone/email
- **RBAC**: Role-based access + deal-participant permissions

### Key Flows
1. **Onboarding** with document upload + OCR verification
2. **CEPEX verification status** for companies/users
3. **Activation** only after AI/fraud checks

---

## 3️⃣ UX & User Workflows

### Onboarding Flow
1. User selects role (Exporter/Importer)
2. Step-by-step onboarding (like Stripe)
   - Personal info → Company info → KYC documents
3. AI/OCR verifies documents
4. CEPEX agent receives flagged issues

### Dashboard Flows
- **Exporter/Importer**: Overview, active deals, matches, messages, notifications
- **CEPEX Agent**: Overview, deals to supervise, flagged anomalies, meetings to host

### Negotiation & Deal Room
1. Importer sends request to exporter
2. Negotiation room opens (chat + files)
3. When ready → propose meeting
4. CEPEX agents get notified → accepts to supervise → deal room scheduled
5. Deal room includes WebRTC video, recording, live signing

### Meetings & Calendar
- Meeting proposals → all parties vote
- Only confirmed when everyone agrees
- Notifications and rescheduling handled via social feed

### Social Feed
- Justifications for late/absent actions
- System notifications (meeting changes, new matches)
- AI-generated reminders

### Discovery & Matching
1. User opens Discovery page
2. AI suggests potential partners based on:
   - Sector
   - Deal type
   - Past deals & performance
   - Verification status
3. Users can filter/search manually
4. Request sent → triggers negotiation workflow

---

## 4️⃣ System Architecture

### Frontend
- **Framework**: Angular 18 + Bootstrap 5 (modular components)
- **Real-time**: Socket.IO client
- **WebRTC**: For video calls in deal rooms

### Backend
- **Framework**: Node.js + NestJS (REST + GraphQL optional)
- **Database**: PostgreSQL 15+ (UUIDs, enums, row-level security, audit logs)
- **ORM**: Prisma
- **Real-time**: WebRTC + Socket.IO (negotiation + deal room)
- **Auth**: JWT + Passport

### AI & OCR Service
- **Language**: Python + FastAPI
- **OCR**: EasyOCR (document verification & fraud detection)
- **Matching**: Custom algorithm based on sector, location, deal type

### Deployment
- **Local**: Docker-compose
- **Production**: AWS / Tunisian cloud
- **Services**: frontend, backend, PostgreSQL, AI module, Redis, Kafka

### Security
- Encrypted file paths
- Hashed passwords (Argon2)
- Audit logs
- Row-level security in PostgreSQL
- JWT auth with role-based guards

---

## 5️⃣ Database Schema

### Core Tables

#### Users & Roles
- `users`: id (UUID), email, password, firstName, lastName, role (ENUM), verificationStatus (ENUM), companyId
- `sessions`: id (UUID), userId, token, expiresAt

#### Companies
- `companies`: id (UUID), name, taxId (unique), sector, location, verificationStatus (ENUM), blockchainHash

#### Deals
- `deals`: id (UUID), title, description, status (ENUM), companyId
- `deal_participants`: id (UUID), dealId, userId

#### Rooms
- `rooms`: id (UUID), dealId
- `room_events`: id (UUID), roomId, type, data (JSON), createdAt

#### Meetings
- `meeting_proposals`: id (UUID), dealId, startTime, endTime, status
- `meeting_votes`: id (UUID), proposalId, userId, vote (boolean)

#### Documents & OCR
- `documents`: id (UUID), companyId, type, url, ocrResults (JSON), isVerified

#### Discovery & Matching
- `matches`: id (UUID), companyId, matchedCompanyId, score (0-1), status

#### Social Feed & Justifications
- `deal_feed`: id (UUID), dealId, userId, content, type (MESSAGE/SYSTEM/JUSTIFICATION), createdAt

#### Audit Logs
- `audit_logs`: id (UUID), action, entityId, entityType, userId, details (JSON), blockchainHash, createdAt

### Design Notes
- Use **UUIDs** everywhere for security
- Use **ENUMs** for statuses and types
- **Indexes** for performance (especially on foreign keys and frequently queried fields)
- **Triggers** for auto-logging / audit updates
- **Row-level security** policies in PostgreSQL

---

## 6️⃣ AI & Matching Workflows

### Document Verification
1. OCR scans uploaded KYC/contract docs
2. AI flags anomalies → sends to CEPEX agent
3. Verification status updated based on results

### Fraud Detection
- Based on document patterns, mismatch, past flags
- Pattern recognition for suspicious documents
- Cross-reference with existing company data

### Discovery & Matchmaking
1. Features extracted: sector, deal type, company metrics, past deals
2. AI computes match score (0–1)
3. Stores in `matches` table
4. Suggests partners in Discovery page

**Matching Algorithm:**
- Sector match: 60% weight
- Location compatibility: 20% weight
- Verification status: 10% weight
- Past deal performance: 10% weight

### Meeting Scheduling AI
- Propose best dates based on availability
- Notify all parties
- Track confirmations via voting system

---

## 7️⃣ Workflows Summary

```
User Onboarding → AI/OCR Check → CEPEX Verification
          ↓
   Discovery / Matches → Send Request
          ↓
   Negotiation Room → CEPEX Agent Notification
          ↓
   Deal Room Scheduled → Recording & Live Signing
          ↓
   Deal Completed → Audit Logs Updated
```

### Detailed Flow

1. **User Registration**
   - User selects role (Exporter/Importer)
   - Completes onboarding wizard
   - Uploads KYC documents

2. **Document Verification**
   - OCR processes documents
   - AI analyzes for fraud/anomalies
   - CEPEX agent reviews flagged items
   - User/company verification status updated

3. **Discovery & Matching**
   - User browses Discovery page
   - AI suggests matches based on profile
   - User can filter/search manually
   - User sends deal request

4. **Negotiation**
   - Negotiation room created
   - Participants can chat and share files
   - Real-time updates via Socket.IO

5. **Meeting Proposal**
   - Participant proposes meeting
   - All parties vote
   - CEPEX agent notified to supervise
   - Meeting confirmed when all agree

6. **Deal Room**
   - WebRTC video call initiated
   - Session recorded
   - Live document signing
   - CEPEX agent supervises

7. **Completion**
   - Deal status updated
   - Audit logs created
   - Blockchain hash generated (optional)

---

## 8️⃣ Frontend Components (Angular)

### Auth Module
- `login.component`: Login form with JWT
- `register.component`: Registration form
- `onboarding.component`: Multi-step wizard (Personal → Company → Documents)

### Dashboard Module
- `dashboard.component`: Role-specific overview + metrics
  - Active deals count
  - Pending matches
  - Upcoming meetings
  - Notifications

### Discovery Module
- `discovery.component`: Search + AI recommendations
  - Filter by sector, location, verification status
  - AI-suggested matches
  - Manual search
  - Send deal request

### Negotiation Module
- `deals-list.component`: List of user's deals
- `deal-room.component`: Chat + file upload
  - Real-time messaging
  - File sharing
  - Meeting proposal button

### Deal Room Module
- `deal-room.component`: WebRTC video, recording, signature
  - Video call interface
  - Recording indicator
  - Document signing canvas
  - CEPEX agent controls

### Meetings Module
- `calendar.component`: Calendar + proposals + votes
  - Calendar view
  - Meeting proposals
  - Voting interface
  - Rescheduling options

### Social Feed Module
- `social-feed.component`: Messages & justifications
  - Deal-specific feed
  - Justification posts
  - System notifications
  - AI reminders

### Settings Module
- Profile management
- Company info
- Notification preferences
- 2FA setup

---

## 9️⃣ Backend Modules (NestJS)

### Auth & RBAC
- `auth.module`: JWT authentication, password hashing
- `auth.controller`: Login, register, refresh token
- `auth.service`: Auth logic, session management
- Guards: `JwtAuthGuard`, `RolesGuard`

### Users & Companies
- `users.module`: User management
- `companies.module`: Company CRUD, verification

### Deals & Deal Participants
- `deals.module`: Deal creation, status updates
- Deal participant management
- Permission checks

### Rooms & Room Events
- `realtime.module`: Socket.IO gateway
- Room event logging
- Real-time messaging

### Meetings & Voting
- `meetings.module`: Meeting proposals, voting system
- Calendar integration
- Notification triggers

### Documents & OCR
- `documents.module`: Document upload, storage
- OCR integration with AI service
- Verification workflow

### Discovery & Matching AI
- `matching.module`: Match computation, ranking
- Integration with Python AI service
- Match suggestions API

### Social Feed & Justifications
- `feed.module`: Feed entries, justifications
- System notifications
- AI-generated reminders

### Audit Logging
- Automatic audit log creation
- Immutable logs
- Blockchain hash generation (optional)

---

## 🔟 Deployment & Security Notes

### Docker Services
```yaml
- frontend (Angular)
- backend (NestJS)
- postgres (PostgreSQL 15+)
- ai-service (Python FastAPI)
- redis (Caching, sessions)
- kafka (Event streaming, optional)
```

### Security Checklist
- ✅ SSL / HTTPS for all endpoints
- ✅ Encrypted storage for sensitive files
- ✅ Role-based API guards + JWT
- ✅ Row-level security in PostgreSQL
- ✅ Audit & recording immutable logs
- ✅ Password hashing with Argon2
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Input validation (class-validator)

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://cepex_user:cepex_password@postgres:5432/cepex_db

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# AI Service
AI_SERVICE_URL=http://ai-service:8000

# File Storage
STORAGE_PATH=/app/storage
ENCRYPTION_KEY=your-encryption-key
```

### Production Considerations
- Use environment-specific configs
- Enable PostgreSQL SSL
- Set up proper backup strategy
- Monitor AI service performance
- Implement rate limiting
- Set up logging aggregation
- Configure CDN for static assets

---

## 1️⃣1️⃣ API Endpoints Summary

### Auth
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/logout` - Logout (invalidate session)

### Users
- `GET /users/me` - Get current user
- `PATCH /users/me` - Update profile
- `GET /users/:id` - Get user by ID (with permissions)

### Companies
- `POST /companies` - Create company
- `GET /companies/:id` - Get company details
- `PATCH /companies/:id` - Update company
- `GET /companies/:id/documents` - List company documents

### Documents
- `POST /documents/upload` - Upload document
- `POST /documents/:id/verify` - Trigger OCR verification
- `GET /documents/:id` - Get document details

### Discovery & Matching
- `GET /matching/discover` - Get AI-suggested matches
- `POST /matching/request` - Send deal request
- `GET /matching/matches` - List user's matches

### Deals
- `GET /deals` - List user's deals
- `GET /deals/:id` - Get deal details
- `POST /deals` - Create deal
- `PATCH /deals/:id/status` - Update deal status

### Rooms
- `GET /rooms/:id` - Get room details
- `GET /rooms/:id/events` - Get room events
- WebSocket: `room:join`, `room:message`, `room:file`

### Meetings
- `POST /meetings/propose` - Propose meeting
- `POST /meetings/:id/vote` - Vote on meeting
- `GET /meetings` - List meetings
- `PATCH /meetings/:id` - Update meeting

### Feed
- `GET /feed/:dealId` - Get deal feed
- `POST /feed` - Post to feed (message/justification)
- `GET /feed/notifications` - Get user notifications

### Dashboard
- `GET /dashboard` - Get dashboard data (role-specific)

---

## 1️⃣2️⃣ Real-time Events (Socket.IO)

### Client → Server
- `room:join` - Join a deal room
- `room:leave` - Leave a deal room
- `room:message` - Send message in room
- `room:file` - Share file in room
- `meeting:propose` - Propose meeting time
- `meeting:vote` - Vote on meeting proposal

### Server → Client
- `room:message` - New message in room
- `room:file` - New file shared
- `meeting:proposed` - New meeting proposal
- `meeting:vote` - Vote cast
- `meeting:confirmed` - Meeting confirmed
- `deal:status` - Deal status changed
- `notification` - New notification

---

## 1️⃣3️⃣ Testing Strategy

### Unit Tests
- Service layer logic
- Utility functions
- Matching algorithms

### Integration Tests
- API endpoints
- Database operations
- Auth flows

### E2E Tests
- Complete user workflows
- Onboarding flow
- Deal creation and negotiation
- Meeting scheduling

### AI Service Tests
- OCR accuracy
- Matching algorithm correctness
- Fraud detection patterns

---

## 1️⃣4️⃣ Future Enhancements

- GraphQL API option
- Mobile app (React Native)
- Advanced AI matching with ML models
- Blockchain integration for immutable records
- Multi-language support (Arabic, French, English)
- Advanced analytics dashboard
- Export/import reports
- Payment integration
- Document templates
- Automated contract generation

---

## ✅ Outcome

This Brain File contains everything needed to build the CEPEX Marketplace:

- ✅ PRD & UX
- ✅ Workflows & rules
- ✅ Tech stack & architecture
- ✅ Database schema
- ✅ AI & OCR
- ✅ Deal matchmaking & discovery
- ✅ Rooms, meetings, social feed
- ✅ Audit & compliance
- ✅ Security & deployment

**Status**: Project foundation exists. Continue implementation following this Brain File as the master reference.
