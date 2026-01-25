# CEPEX Marketplace - Production Deployment Guide

This guide walks you through deploying the CEPEX Marketplace to production using Docker Compose.

## 📋 Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- At least 4GB RAM available
- 10GB free disk space

## 🚀 Quick Start

### 1. Set Up Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit with your production values
nano .env  # or use your preferred editor
```

**Required Variables:**
- `JWT_SECRET` - Generate with: `openssl rand -base64 32`
- `POSTGRES_PASSWORD` - Strong database password
- `ENCRYPTION_KEY` - Generate with: `openssl rand -base64 32`

### 2. Make Deployment Script Executable (Linux/Mac)

```bash
chmod +x deploy.sh
```

### 3. Deploy

```bash
./deploy.sh
```

The script will:
- ✅ Validate environment variables
- ✅ Stop existing containers
- ✅ Build all Docker images
- ✅ Start all services
- ✅ Wait for services to be healthy
- ✅ Run database migrations
- ✅ Display deployment status

## 📊 Verify Deployment

### Check Service Status

```bash
docker-compose -f docker-compose.prod.yml ps
```

All services should show `Up (healthy)` status.

### Test Endpoints

1. **Frontend**: http://localhost
2. **Backend Health**: http://localhost/api/health
3. **API Documentation**: http://localhost/docs

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
docker-compose -f docker-compose.prod.yml logs -f ai-service
```

## 🏗️ Architecture

```
┌─────────────┐
│   Nginx     │ Port 80/443
│  (Frontend) │
└──────┬──────┘
       │
       ├── /api/* → Backend:3000
       ├── /socket.io/* → Backend:3000
       └── /* → Static Angular files
       
┌─────────────┐     ┌─────────────┐
│   NestJS    │────▶│ PostgreSQL  │
│   Backend   │     │  (Port 5432)│
└──────┬──────┘     └─────────────┘
       │
       ├──▶ Redis (Port 6379)
       └──▶ AI Service (Port 8000)
```

## 🔧 Common Operations

### Restart Services

```bash
docker-compose -f docker-compose.prod.yml restart
```

### Stop Services

```bash
docker-compose -f docker-compose.prod.yml down
```

### Update and Redeploy

```bash
# Pull latest code
git pull

# Rebuild and restart
./deploy.sh
```

### Run Database Migrations Manually

```bash
docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
```

### Access Database

```bash
docker-compose -f docker-compose.prod.yml exec postgres psql -U cepex_user -d cepex_db
```

### Backup Database

```bash
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U cepex_user cepex_db > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore Database

```bash
cat backup_file.sql | docker-compose -f docker-compose.prod.yml exec -T postgres psql -U cepex_user -d cepex_db
```

## 🔒 Security Checklist

- [ ] Change all default passwords in `.env`
- [ ] Use strong `JWT_SECRET` (32+ characters)
- [ ] Use strong `ENCRYPTION_KEY` (32+ characters)
- [ ] Configure SSL/HTTPS certificates (see SSL section)
- [ ] Set up firewall rules
- [ ] Enable PostgreSQL SSL connections
- [ ] Configure CORS properly for production domain
- [ ] Set up regular database backups
- [ ] Monitor logs for suspicious activity

## 🔐 SSL/HTTPS Configuration

### Option 1: Let's Encrypt (Recommended)

1. Install Certbot
2. Obtain certificates:
   ```bash
   certbot certonly --standalone -d yourdomain.com
   ```
3. Update `docker-compose.prod.yml` to mount certificates
4. Update `nginx/default.conf` to use SSL

### Option 2: Self-Signed (Development Only)

```bash
# Generate self-signed certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/key.pem \
  -out nginx/ssl/cert.pem
```

## 📈 Monitoring

### Health Checks

All services include health checks:
- Backend: `GET /health`
- Frontend: `GET /health`
- AI Service: `GET /health`
- PostgreSQL: `pg_isready`
- Redis: `redis-cli ping`

### Resource Usage

```bash
docker stats
```

## 🐛 Troubleshooting

### Services Won't Start

1. Check logs: `docker-compose -f docker-compose.prod.yml logs`
2. Verify environment variables: `cat .env`
3. Check disk space: `df -h`
4. Check Docker resources: `docker system df`

### Database Connection Issues

1. Verify PostgreSQL is healthy: `docker-compose -f docker-compose.prod.yml ps postgres`
2. Check connection string in `.env`
3. Test connection: `docker-compose -f docker-compose.prod.yml exec backend npx prisma db pull`

### Frontend Not Loading

1. Check Nginx logs: `docker-compose -f docker-compose.prod.yml logs frontend`
2. Verify build output: `docker-compose -f docker-compose.prod.yml exec frontend ls -la /usr/share/nginx/html`
3. Test Nginx config: `docker-compose -f docker-compose.prod.yml exec frontend nginx -t`

### AI Service Issues

1. Check logs: `docker-compose -f docker-compose.prod.yml logs ai-service`
2. Verify dependencies: `docker-compose -f docker-compose.prod.yml exec ai-service pip list`
3. Test health endpoint: `curl http://localhost:8000/health`

## 📝 Environment Variables Reference

See `.env.example` for all available environment variables and their descriptions.

## 🚢 Production Deployment (Cloud)

### AWS Deployment

1. Use EC2 or ECS for container orchestration
2. Use RDS for PostgreSQL
3. Use ElastiCache for Redis
4. Use S3 for file storage
5. Use CloudFront for CDN
6. Use Route 53 for DNS
7. Use ACM for SSL certificates

### Azure Deployment

1. Use Azure Container Instances or AKS
2. Use Azure Database for PostgreSQL
3. Use Azure Cache for Redis
4. Use Azure Blob Storage for files
5. Use Azure CDN
6. Use Azure DNS
7. Use Azure Key Vault for secrets

## 📞 Support

For issues or questions, refer to:
- [BRAIN_FILE.md](./BRAIN_FILE.md) - Complete project specifications
- [README.md](./README.md) - Project overview

---

**Last Updated**: January 2026
