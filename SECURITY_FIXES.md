# Security Fixes: Non-Root Container Users

## ✅ Fixed Issues

All Dockerfiles have been updated to run as non-root users, following security best practices.

### 1. Backend Dockerfile (`backend/Dockerfile`)

**Changes:**
- Created non-root user `appuser` with group `appgroup`
- Set proper ownership of `/app` directory
- Application runs as `appuser` instead of root

**Security Impact:**
- Reduces attack surface if container is compromised
- Limits file system access to application directory only

### 2. Frontend Dockerfile (`frontend/Dockerfile`)

**Changes:**
- Switched to `nginxinc/nginx-unprivileged:alpine` image
- Runs as `nginx` user (non-root)
- Nginx listens on port 8080 (non-privileged port)
- Port mapping: `80:8080` in docker-compose (external port 80 maps to internal 8080)

**Security Impact:**
- Nginx cannot bind to privileged ports (< 1024) without root
- External access still works on port 80 via Docker port mapping
- Reduced privilege escalation risk

**Note:** For HTTPS (port 443), you'll need to:
- Use a reverse proxy (like Traefik or Caddy) that handles SSL termination
- Or configure nginx with SSL certificates and use port mapping `443:8443`

### 3. AI Service Dockerfile (`ai-service/Dockerfile`)

**Changes:**
- Created non-root user `appuser` with group `appuser`
- Set ownership of `/app` directory
- Application runs as `appuser` instead of root

**Security Impact:**
- Prevents AI service from accessing system files
- Limits potential damage from code execution vulnerabilities

### 4. Docker Compose Updates

**Changes:**
- Updated frontend port mapping from `80:80` to `80:8080`
- Removed `443:443` mapping (can be added later with proper SSL setup)

## 🔒 Security Benefits

1. **Principle of Least Privilege**: Containers run with minimal required permissions
2. **Reduced Attack Surface**: Compromised containers cannot access system-level resources
3. **Compliance**: Meets security scanning requirements (SonarQube, Snyk, etc.)
4. **Defense in Depth**: Multiple layers of security protection

## 📋 Verification

After deployment, verify containers are running as non-root:

```bash
# Check backend
docker exec cepex-backend-prod id
# Should show: uid=100(appuser) gid=101(appgroup)

# Check frontend
docker exec cepex-frontend-prod id
# Should show: uid=101(nginx) gid=101(nginx)

# Check AI service
docker exec cepex-ai-service-prod id
# Should show: uid=999(appuser) gid=999(appuser)
```

## ⚠️ Important Notes

1. **Port Mapping**: Frontend now uses `80:8080` mapping. External access is still on port 80, but internally nginx listens on 8080.

2. **Storage Volumes**: Ensure volume permissions are correct:
   ```bash
   # If storage volume has permission issues:
   docker exec -u root cepex-backend-prod chown -R appuser:appgroup /app/storage
   ```

3. **HTTPS Setup**: For production HTTPS:
   - Use a reverse proxy (Traefik, Caddy, or nginx) in front
   - Or configure SSL certificates and map `443:8443` with nginx listening on 8443

4. **File Permissions**: If you encounter permission errors:
   - Check volume mounts
   - Ensure directories are writable by the non-root user
   - Adjust ownership in Dockerfile if needed

## 🧪 Testing

After applying these changes:

1. **Rebuild containers:**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   ```

2. **Start services:**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Verify non-root execution:**
   ```bash
   docker exec cepex-backend-prod id
   docker exec cepex-frontend-prod id
   docker exec cepex-ai-service-prod id
   ```

4. **Test functionality:**
   - Frontend loads on http://localhost
   - Backend API responds on http://localhost/api/health
   - AI service responds on internal network

---

**Status**: ✅ All containers now run as non-root users
