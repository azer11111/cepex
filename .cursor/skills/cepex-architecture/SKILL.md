---
name: cepx-architecture
description: Core architectural patterns for CEPEX Marketplace: Supervised WebRTC with SFU, AI/OCR fraud detection pipeline, and vector-based matchmaking engine. Use when implementing WebRTC rooms, document verification, OCR processing, or matchmaking algorithms.
---

# CEPEX Architecture Patterns

This skill documents the three critical architectural components of the CEPEX Marketplace platform.

## 1. Supervised WebRTC Logic

### Architecture Requirements

Standard P2P WebRTC is insufficient for supervised recording. Use an **SFU (Selective Forwarding Unit)** such as:
- **LiveKit** (recommended for ease of integration)
- **Mediasoup** (more control, higher complexity)

### Key Logic: JWT Validation Before Track Initialization

The room must **NOT** initialize audio/video tracks until the CEPEX Agent's JWT is validated as a participant.

**Implementation Pattern:**
```typescript
// Pseudo-code flow
1. User requests to join deal room
2. Backend validates JWT and role
3. If CEPEX Agent → grant supervisor permissions
4. Only after validation → initialize media tracks
5. SFU server creates room with recording enabled
```

### Recording Requirements

- **Server-side recording** is mandatory for audit log compliance
- Recording must capture:
  - All audio/video streams
  - Screen shares (if applicable)
  - Chat messages
  - Document signing events
- Recordings stored securely with encryption
- Linked to `audit_logs` table in database

### Integration Points

- NestJS backend validates JWT before room creation
- Frontend WebRTC client connects only after receiving room token
- SFU server handles media routing and recording
- Recording events logged to `room_events` table

---

## 2. AI/OCR Fraud Pipeline

### Technology Stack

- **YOLOv8**: Document layout detection and structure analysis
- **EasyOCR**: Text extraction from detected regions
- **Python FastAPI**: Microservice handling OCR processing

### Workflow

When an Exporter uploads a tax ID or commercial registry:

1. **NestJS Backend**:
   - Saves file to encrypted storage
   - Emits `DocumentUploaded` event (via event emitter or message queue)
   - Returns upload confirmation to user

2. **Python Microservice**:
   - Receives event with file path and user metadata
   - Runs YOLOv8 for layout detection
   - Extracts text using EasyOCR
   - Compares extracted "Company Name/ID" against user's input
   - Calculates `confidence_score` (0.0 to 1.0)

3. **Database Update**:
   - Saves results to `ocr_results` table:
     - `document_id` (UUID)
     - `extracted_text` (JSON)
     - `confidence_score` (DECIMAL)
     - `company_name_match` (BOOLEAN)
     - `tax_id_match` (BOOLEAN)
   - If `confidence_score < 0.8`:
     - Set document `status = FLAGGED`
     - Notify CEPEX Agent via notification system
     - Update company `verificationStatus = PENDING_REVIEW`

### Event Structure

```typescript
interface DocumentUploadedEvent {
  documentId: string;
  filePath: string;
  userId: string;
  companyId: string;
  documentType: 'TAX_ID' | 'COMMERCIAL_REGISTRY';
  userInput: {
    companyName: string;
    taxId: string;
  };
}
```

### Confidence Scoring Logic

```python
# Pseudo-code
confidence_score = (
    company_name_similarity * 0.5 +
    tax_id_exact_match * 0.3 +
    document_structure_validity * 0.2
)

if confidence_score < 0.8:
    flag_for_review()
```

---

## 3. Matchmaking Engine

### Vector-Based Approach

For the prototype, implement vector-based matching using **PostgreSQL with pgvector extension**.

### Data Embedding

Embed the following into vectors:
- **Company sectors** (e.g., "Agriculture", "Textiles", "Technology")
- **Deal types** (e.g., "B2B", "B2C", "Wholesale", "Retail")
- **Product categories** (optional, for future enhancement)

### Similarity Calculation

Use **cosine similarity** for matching:

$$\text{similarity} = \frac{A \cdot B}{\|A\| \|B\|}$$

Where:
- `A` = Importer's preference vector
- `B` = Exporter's profile vector
- Result ranges from -1 (opposite) to 1 (identical)

### Implementation Pattern

1. **On Profile Creation/Update**:
   - Generate embedding vector from company data
   - Store in `companies.embedding` column (vector type)

2. **On Discovery Request**:
   ```sql
   SELECT 
     c.*,
     1 - (c.embedding <=> :user_embedding) AS similarity
   FROM companies c
   WHERE c.role = 'EXPORTER'
     AND c.verificationStatus = 'VERIFIED'
   ORDER BY similarity DESC
   LIMIT 20;
   ```

3. **Threshold Filtering**:
   - Only return matches with `similarity > 0.3` (configurable)
   - Rank by similarity score
   - Apply additional filters (location, sector) as needed

### Database Schema

```prisma
model Company {
  id                String   @id @default(uuid())
  // ... other fields
  embedding         Unsupported("vector(1536)")? // pgvector column
  // ... other fields
}
```

### Python Service Integration

The AI service can:
- Generate embeddings using sentence transformers or OpenAI embeddings
- Update company embeddings via API endpoint
- Provide match ranking service

### Why Vector-Based?

- **AI-powered claim**: Real mathematical similarity, not random sorting
- **Scalable**: Efficient similarity search with pgvector indexes
- **Flexible**: Can incorporate multiple dimensions (sector, deal type, history)
- **Future-proof**: Easy to add ML model improvements later

---

## Integration Checklist

When implementing these components:

### WebRTC
- [ ] Choose SFU (LiveKit or Mediasoup)
- [ ] Implement JWT validation before track initialization
- [ ] Configure server-side recording
- [ ] Link recordings to audit logs
- [ ] Test with CEPEX Agent supervision flow

### OCR Pipeline
- [ ] Set up YOLOv8 for layout detection
- [ ] Configure EasyOCR with appropriate languages (en, fr, ar)
- [ ] Implement event emission from NestJS
- [ ] Create Python service endpoint for OCR processing
- [ ] Implement confidence scoring algorithm
- [ ] Set up FLAGGED status workflow
- [ ] Create CEPEX Agent notification system

### Matchmaking
- [ ] Install pgvector extension in PostgreSQL
- [ ] Create embedding generation service
- [ ] Update company schema with vector column
- [ ] Implement cosine similarity query
- [ ] Add similarity threshold configuration
- [ ] Test discovery endpoint with vector search
- [ ] Verify ranking accuracy

---

## Additional Resources

- For WebRTC: See `backend/src/meetings/` module
- For OCR: See `ai-service/main.py` and `ai-service/ocr.py`
- For Matching: See `backend/src/matching/` module and `ai-service/matching.py`
- For database schema: See `backend/prisma/schema.prisma`
