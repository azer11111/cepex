process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.DATABASE_URL =
    process.env.DATABASE_URL ||
        'postgresql://cepex_user:cepex_password@localhost:5433/cepex_db';
process.env.AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
//# sourceMappingURL=jest-e2e.setup.js.map