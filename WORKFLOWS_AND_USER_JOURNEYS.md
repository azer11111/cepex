# CEPEX Marketplace — Features, Workflows, and User Journeys

This document describes the product features and step-by-step workflows (“user journeys”) across the CEPEX Marketplace.

## 1) Product Purpose
CEPEX Marketplace connects Tunisian exporters with international importers.

Core value:
- Verified profiles (KYC)
- AI-assisted matching
- Deal collaboration (chat, documents, meetings, video)

## 2) Roles
- **Exporter**: creates an exporter company profile, completes KYC, publishes/export offerings, receives matches, engages in deals.
- **Importer**: creates an importer company profile, completes KYC (if required), browses/discovers exporters, receives matches, engages in deals.
- **CEPEX Agent/Admin**: reviews verification/KYC, audits activity, supports disputes, oversees marketplace integrity.

## 3) System Components (High-Level)
- **Frontend**: Angular app (UI, onboarding, deal room, real-time UX).
- **Backend**: NestJS API (Auth, Companies, Matching, Deals, Meetings, Documents, Feed, Dashboard, Realtime gateway).
- **AI Service**: FastAPI (OCR + matching-related AI utilities).
- **DB**: PostgreSQL via Prisma.
- **Realtime**: Socket.IO (chat + WebRTC signaling).

## 4) Feature Map (by module)

### 4.1 Authentication & Accounts
- Register
- Login
- JWT-based session
- Role-based access (Exporter / Importer / Agent)

### 4.2 Company Onboarding (Profile)
- Create company profile:
  - Company name
  - Tax ID / Registration number
  - Sector
  - Location
- Persist companyId into current user session storage

### 4.3 KYC Document Upload + OCR (Real-Time)
- Upload KYC documents (PDF or image)
- Start an async OCR job
- Stream OCR progress (SSE) back to the frontend
- Page-level progress for PDF documents
- Persist OCR results into a `Document` record

### 4.4 Matching (AI-assisted)
- Compute matches between a target company and candidates
- Store match outcomes (depending on backend configuration)
- Supports deterministic testing via mocking AI calls

### 4.5 Deals
- Create/participate in deals between matched parties
- Deal room collaboration
- Deal statuses (based on backend schema/enums)

### 4.6 Deal Room (Realtime Collaboration)
- Real-time chat
- Participant presence (join/leave)
- WebRTC signaling for video call setup

### 4.7 Meetings
- Propose meeting times
- Voting/consensus flow
- Schedule confirmation

### 4.8 Documents
- Upload and associate documents to a company/deal (module dependent)
- OCR results stored on KYC documents

### 4.9 Feed & Notifications
- Social/activity feed
- Notifications (real-time or polled depending on client flow)

### 4.10 Dashboard
- Basic stats & KPIs (role-dependent)

## 5) Step-by-Step Workflows

### 5.1 Exporter Journey (happy path)

#### Step 1 — Register
1. Exporter opens the app.
2. Goes to **Register**.
3. Submits registration form.
4. Backend returns JWT token and user payload.
5. Frontend stores `cepex_token` + `cepex_user`.

#### Step 2 — Company Onboarding
1. Exporter is redirected to **Onboarding**.
2. Fills company info (name, taxId, sector, location).
3. Clicks **Next**.
4. Frontend calls `POST /companies/onboard`.
5. Backend creates company and returns company data.
6. Frontend stores `companyId` (in local storage user payload).

#### Step 3 — KYC Upload + Real-Time OCR (PDF/image)
1. Exporter uploads a PDF/image document.
2. Frontend starts async job via `POST /documents/ocr-jobs` (multipart: `file`, `companyId`).
3. Backend returns `{ jobId, token }`.
4. Frontend opens SSE stream:
   - `GET /documents/ocr-jobs/{jobId}/events?token=...`
5. Backend streams events:
   - `queued` → `started` → `sending_to_ai`
   - **page-level events** (PDF):
     - `ocr_pages` with total pages
     - `ocr_page_started` / `ocr_page_done`
   - `saving` → `completed`
6. On completion:
   - Frontend displays OCR “description” (full text) + extracted fields (company name, tax id when detected).
   - Backend persists a `Document` row containing `ocrResults`.

#### Step 4 — Submit for Verification
1. Exporter clicks **Submit for Verification**.
2. (Current UX) The UI proceeds once company exists and at least one OCR result exists.
3. If you want a stricter verification state machine, it should be enforced server-side (e.g., verification status enums).

#### Step 5 — Discovery / Matching
1. Exporter enters Discovery.
2. Backend provides recommended counterparties or exporter can search.
3. Matching service computes compatibility.
4. Exporter views match explanations (if exposed by API).

#### Step 6 — Deal Engagement
1. Exporter and importer start a deal (via match / invitation).
2. Both join deal room.
3. Chat and documents are used to exchange details.

#### Step 7 — Video Call (Deal Room)
1. User clicks **Start Call** inside the deal room.
2. WebRTC negotiation is performed via Socket.IO signaling events.
3. Media streams attach to local/remote video elements.

#### Step 8 — Meetings
1. A party proposes meeting slots.
2. Counterparty votes.
3. The selected slot becomes the confirmed meeting.

#### Step 9 — Closing / Follow-up
1. Deal status is updated as parties progress.
2. Feed + notifications reflect key events.
3. Dashboard shows updated KPIs.

---

### 5.2 Importer Journey (happy path)
The importer journey mirrors the exporter journey, with a different intent:

1. Register + login
2. Company onboarding
3. KYC upload (if required)
4. Discovery: browse exporter profiles/offers
5. Receive matches / request introductions
6. Deal room collaboration
7. Meetings + negotiation
8. Close deal

---

### 5.3 CEPEX Agent/Admin Journey

#### Step 1 — Access
1. Agent logs in.
2. Navigates to admin/agent views.

#### Step 2 — Review KYC
1. Agent views company verification queue.
2. Checks:
   - uploaded documents
   - OCR text and extracted fields
   - inconsistencies
3. Agent approves/requests re-upload.

#### Step 3 — Oversight
- Monitor disputes
- Audit logs review
- Investigate suspicious activity

## 6) Real-Time Channels

### 6.1 WebSockets (Socket.IO)
Primary real-time needs:
- Deal room join
- Chat messages
- WebRTC signaling (offer/answer/ice candidates)

### 6.2 SSE (Server-Sent Events)
Used for OCR jobs:
- `GET /documents/ocr-jobs/{jobId}/events?token=...`

SSE is chosen because:
- It’s simple for one-way progress streaming.
- It works well with long-running OCR without blocking the request.

## 7) OCR: What “Real-Time” Means Here
The system provides two layers of real-time feedback:
- **Upload progress**: bytes uploaded from browser to backend.
- **OCR progress**: streamed job progress, including **page-by-page progress for PDFs**.

Important behavior:
- PDF OCR is limited by `OCR_MAX_PAGES` (AI service).
- If AI streaming fails, backend falls back to non-stream `/ocr`.

## 8) Key Environment Variables
Backend:
- `DATABASE_URL`
- `JWT_SECRET`
- `AI_SERVICE_URL`
- `FRONTEND_URL`

AI service:
- `OCR_LANGUAGES` (e.g. `en,fr`)
- `OCR_MAX_PAGES` (e.g. `3`)

## 9) Testing & Validation
- Backend unit/module tests: `backend/test/*`
- E2E tests: `backend/test/auth/auth.e2e-spec.ts`
- Test instructions: see `backend/TESTING.md`

## 10) Local Development & Operations

### 10.1 Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local frontend/backend runs)
- PostgreSQL (if running backend locally without Docker)

### 10.2 Quick Start (Docker Compose)
```bash
# From repo root
docker-compose up -d --build ai-service
# Then start backend locally (or via docker-compose if you prefer)
cd backend
npm install
npm run start:dev
# Then start frontend
cd ../frontend
npm install
npm start
```

### 10.3 Environment Variables

#### Backend (.env)
```bash
DATABASE_URL="postgresql://cepex_user:cepex_password@localhost:5433/cepex_db"
JWT_SECRET="your-secret-key"
AI_SERVICE_URL="http://localhost:8000"
FRONTEND_URL="http://localhost:4200"
```

#### AI Service (.env or Docker)
```bash
OCR_LANGUAGES="en,fr"
OCR_MAX_PAGES=3
```

#### Frontend (src/environments/environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
};
```

### 10.4 Testing
- Backend unit/module tests: `npm run test` (from `backend/`)
- E2E tests: `npm run test:e2e` (from `backend/`)
- See `backend/TESTING.md` for detailed test setup and troubleshooting.

### 10.5 Troubleshooting
- Frontend build errors: check imports and Ng-Zorro module imports in standalone components.
- AI service OCR failures: ensure `PyMuPDF` and `OpenCV` are installed in the Docker image.
- Backend 404s on `/`: normal; use `/health` to verify liveness.
- SSE OCR progress not updating: verify `AI_SERVICE_URL` and that the AI service `/ocr/stream` is reachable.

### 10.6 Production Considerations
- Use HTTPS for all services.
- Rotate JWT secrets regularly.
- Set database connection pooling.
- Consider Redis for job persistence if you need OCR job recovery across restarts.

## 11) Known Constraints / Notes
- OCR extraction is pattern-based (regex). Results depend on document quality.
- Page-level progress exists for OCR jobs; “token” in SSE URL is used to authorize the stream.
- If you want a hardened production authorization model for OCR streaming, consider:
  - tying stream tokens to userId + jobId
  - expiring tokens aggressively
  - optionally using cookies + same-origin SSE
