# Installation Guide - Production Refinements

## 📦 Backend Dependencies

Install the Swagger package:

```bash
cd backend
npm install @nestjs/swagger
```

## 🔧 Configuration

### Backend

All interceptors, filters, and middleware are already configured in:
- `backend/src/main.ts` - Swagger, interceptors, filters, validation
- `backend/src/app.module.ts` - Logger middleware

### Frontend

All interceptors and error handler are configured in:
- `frontend/src/app/app.config.ts`

## ✅ Verification Steps

### 1. Backend Response Format

Start the backend and test any endpoint:

```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{
  "data": {
    "status": "ok",
    "timestamp": "2026-01-25T...",
    "service": "cepex-backend"
  },
  "timestamp": "2026-01-25T..."
}
```

### 2. Swagger Documentation

Visit: http://localhost:3000/api

You should see:
- Complete API documentation
- Try it out functionality
- JWT Bearer authentication option

### 3. Frontend Interceptors

1. Open browser DevTools → Network tab
2. Make any API request (e.g., login)
3. Check request headers - should include `Authorization: Bearer <token>`
4. Check for loading spinner during requests

### 4. Error Handling

1. Trigger an error (e.g., invalid login)
2. Should see error toast notification
3. Check console for error details (development only)

### 5. Lazy Loading

1. Open DevTools → Network tab
2. Navigate to different routes
3. Should see component files loaded on-demand (not in initial bundle)

### 6. Signals Performance

1. Open DevTools → Performance tab
2. Send a message in deal room
3. Only the message list should re-render (not entire page)

---

## 🐛 Troubleshooting

### Backend: Swagger not showing

```bash
cd backend
npm install @nestjs/swagger
npm run start:dev
```

### Frontend: Interceptors not working

Check `app.config.ts` - ensure `withInterceptors()` is called:
```typescript
provideHttpClient(
  withInterceptors([authInterceptor, loadingInterceptor])
)
```

### Frontend: Signals not updating

Ensure you're using signal functions:
```typescript
// ✅ Correct
this.messages.update(msgs => [...msgs, newMsg]);

// ❌ Wrong
this.messages().push(newMsg);
```

---

**All refinements are complete and ready for testing!**
