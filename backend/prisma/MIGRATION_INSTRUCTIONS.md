# Database Migration Instructions

## Migration: Add Unique Constraint to MeetingVote

This migration adds a unique constraint to prevent duplicate votes on meeting proposals.

### Option 1: Using Prisma Migrate (Recommended)

```bash
cd backend
npx prisma migrate dev --name add_meeting_vote_unique_constraint
```

This will:
1. Create a migration file
2. Apply it to your database
3. Regenerate Prisma Client

### Option 2: Manual SQL (If migrate dev doesn't work)

If you're in a non-interactive environment, you can apply the migration manually:

```sql
-- Add unique constraint to prevent duplicate votes
ALTER TABLE "MeetingVote" 
ADD CONSTRAINT "MeetingVote_proposalId_userId_key" 
UNIQUE ("proposalId", "userId");
```

Then regenerate Prisma Client:
```bash
npx prisma generate
```

### Option 3: Using Prisma Migrate Deploy (Production)

For production environments:

```bash
cd backend
npx prisma migrate deploy
```

This applies all pending migrations without creating new ones.

---

## After Migration: Run Seed Script

Once the migration is applied, run the seed script to populate test data:

```bash
cd backend
npm run prisma:seed
```

Or directly:
```bash
cd backend
npx ts-node prisma/seed.ts
```

This will create:
- 5 verified exporters with varying deal counts (0, 2, 5, 8, 12)
- 5 verified importers with varying deal counts (0, 1, 4, 7, 10)
- 1 CEPEX agent
- Multiple completed deals for testing the matching algorithm
- Sample active deals and matches

---

## Verify Migration

Check that the constraint exists:

```sql
SELECT 
    conname AS constraint_name,
    contype AS constraint_type
FROM pg_constraint
WHERE conrelid = 'MeetingVote'::regclass
AND contype = 'u';
```

You should see a constraint named `MeetingVote_proposalId_userId_key`.
