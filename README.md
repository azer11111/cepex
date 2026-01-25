# CEPEX Marketplace

A secure, AI-powered marketplace platform that matches Tunisian exporters with importers worldwide, with CEPEX supervision.

## 📋 Overview

CEPEX Marketplace facilitates international trade by connecting exporters and importers through an intelligent matching system, with comprehensive fraud prevention, supervised deal rooms, and AI-powered discovery.

**See [BRAIN_FILE.md](./BRAIN_FILE.md) for complete project specifications and architecture.**

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.10+ (for AI service development)

### Running with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Local Development

#### Backend (NestJS)

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npx prisma migrate dev

# Seed database (optional)
npm run prisma:seed

# Start development server
npm run start:dev
```

Backend runs on `http://localhost:3000`

#### Frontend (Angular)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs on `http://localhost:4200`

#### AI Service (Python)

```bash
cd ai-service

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start service
python main.py
```

AI Service runs on `http://localhost:8000`

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Angular   │────▶│   NestJS    │────▶│ PostgreSQL  │
│  Frontend   │     │   Backend   │     │  Database   │
└─────────────┘     └─────────────┘     └─────────────┘
                            │
                            ▼
                    ┌─────────────┐
                    │   Python    │
                    │  AI Service │
                    │ (OCR/Match) │
                    └─────────────┘
```

## 📁 Project Structure

```
cepex/
├── backend/          # NestJS backend API
│   ├── src/
│   │   ├── auth/     # Authentication & RBAC
│   │   ├── users/     # User management
│   │   ├── companies/ # Company management
│   │   ├── deals/     # Deal management
│   │   ├── matching/  # AI matching service
│   │   ├── meetings/  # Meeting scheduling
│   │   ├── feed/      # Social feed
│   │   └── ...
│   └── prisma/        # Database schema & migrations
├── frontend/          # Angular frontend
│   └── src/
│       ├── app/
│       │   ├── features/  # Feature modules
│       │   └── core/      # Core services & guards
│       └── ...
├── ai-service/        # Python AI/OCR service
│   ├── main.py        # FastAPI application
│   └── matching.py    # Matching algorithm
├── docker-compose.yml # Docker services configuration
└── BRAIN_FILE.md      # Master specification document
```

## 🔐 User Roles

- **Exporter**: Tunisian companies exporting goods/services
- **Importer**: International companies importing from Tunisia
- **CEPEX Agent**: Supervises deals, verifies documents, hosts meetings
- **Admin**: System administration

## 🔑 Key Features

- ✅ User authentication with JWT & optional 2FA
- ✅ Multi-step onboarding with document verification
- ✅ AI-powered OCR for document verification
- ✅ Fraud detection using AI
- ✅ Intelligent matchmaking algorithm
- ✅ Real-time negotiation rooms (Socket.IO)
- ✅ WebRTC video calls in deal rooms
- ✅ Meeting scheduling with voting system
- ✅ Social feed for communications
- ✅ Comprehensive audit logging
- ✅ Role-based access control (RBAC)

## 📚 Documentation

- **[BRAIN_FILE.md](./BRAIN_FILE.md)** - Complete project specifications, architecture, and workflows
- API documentation available at `/api/docs` when backend is running
- AI service documentation at `/docs` when AI service is running

## 🛠️ Development

### Database Migrations

```bash
cd backend
npx prisma migrate dev --name migration_name
npx prisma generate
```

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🔒 Security

- JWT authentication with secure token storage
- Password hashing with Argon2
- Row-level security in PostgreSQL
- Encrypted file storage
- Comprehensive audit logging
- CORS configuration
- Input validation

## 📝 Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://cepex_user:cepex_password@localhost:5433/cepex_db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
AI_SERVICE_URL=http://localhost:8000
STORAGE_PATH=./storage
ENCRYPTION_KEY=your-encryption-key
```

### AI Service

```env
OCR_LANGUAGES=en,fr
MATCHING_THRESHOLD=0.3
```

## 🚢 Deployment

See deployment section in [BRAIN_FILE.md](./BRAIN_FILE.md) for production deployment guidelines.

## 📄 License

[Add your license here]

## 👥 Contributors

[Add contributors here]

---

**For detailed specifications, workflows, and architecture, see [BRAIN_FILE.md](./BRAIN_FILE.md)**
