#!/bin/bash

set -e  # Exit on any error

echo "🚀 CEPEX Marketplace Production Deployment Script"
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ Error: .env file not found!${NC}"
    echo -e "${YELLOW}📝 Please create a .env file from .env.example and configure it with your production values.${NC}"
    echo ""
    echo "Example:"
    echo "  cp .env.example .env"
    echo "  nano .env  # Edit with your values"
    exit 1
fi

echo -e "${GREEN}✅ .env file found${NC}"

# Validate required environment variables
echo ""
echo "🔍 Validating environment variables..."

source .env

REQUIRED_VARS=("JWT_SECRET" "POSTGRES_PASSWORD" "ENCRYPTION_KEY")
MISSING_VARS=()

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        MISSING_VARS+=("$var")
    fi
done

if [ ${#MISSING_VARS[@]} -ne 0 ]; then
    echo -e "${RED}❌ Error: Missing required environment variables:${NC}"
    for var in "${MISSING_VARS[@]}"; do
        echo -e "  ${RED}- $var${NC}"
    done
    echo ""
    echo "Please set these variables in your .env file."
    exit 1
fi

echo -e "${GREEN}✅ All required environment variables are set${NC}"

# Stop existing containers
echo ""
echo "🛑 Stopping existing containers..."
docker-compose -f docker-compose.prod.yml down || true

# Build and start services
echo ""
echo "🔨 Building and starting services..."
docker-compose -f docker-compose.prod.yml up --build -d

# Wait for services to be healthy
echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check if backend is ready
echo "🔍 Checking backend health..."
MAX_RETRIES=30
RETRY_COUNT=0
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if docker-compose -f docker-compose.prod.yml exec -T backend node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})" 2>/dev/null; then
        echo -e "${GREEN}✅ Backend is healthy${NC}"
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "   Waiting... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo -e "${YELLOW}⚠️  Backend health check timeout, but continuing with migrations...${NC}"
fi

# Run Prisma migrations
echo ""
echo "📦 Running database migrations..."
if docker-compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy; then
    echo -e "${GREEN}✅ Database migrations completed successfully${NC}"
else
    echo -e "${RED}❌ Error: Database migrations failed${NC}"
    echo "Check the logs with: docker-compose -f docker-compose.prod.yml logs backend"
    exit 1
fi

# Generate Prisma client (if needed)
echo ""
echo "🔧 Generating Prisma client..."
docker-compose -f docker-compose.prod.yml exec -T backend npx prisma generate || true

# Final status check
echo ""
echo "📊 Deployment Status:"
echo "===================="
docker-compose -f docker-compose.prod.yml ps

echo ""
echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo ""
echo "🌐 Services are available at:"
echo "   - Frontend: http://localhost"
echo "   - Backend API: http://localhost/api"
echo "   - API Docs: http://localhost/docs"
echo ""
echo "📝 Useful commands:"
echo "   - View logs: docker-compose -f docker-compose.prod.yml logs -f"
echo "   - Stop services: docker-compose -f docker-compose.prod.yml down"
echo "   - Restart services: docker-compose -f docker-compose.prod.yml restart"
echo ""
