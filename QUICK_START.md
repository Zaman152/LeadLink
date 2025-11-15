# Quick Start Guide

Get LeadLink up and running in 5 minutes.

## Prerequisites Check

- [ ] Node.js 18+ installed (`node --version`)
- [ ] PostgreSQL database available
- [ ] Git installed

## Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

## Step 2: Set Up Database

```bash
cd backend

# Create .env file
cp .env.example .env

# Edit .env and add your DATABASE_URL
# Example: DATABASE_URL="postgresql://user:password@localhost:5432/leadlink?schema=public"
```

**Edit `backend/.env`** with your PostgreSQL connection string.

## Step 3: Initialize Database

```bash
cd backend

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

## Step 4: Configure Frontend

```bash
cd frontend

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

## Step 5: Start Development Servers

**Option A: Run both together (from root):**
```bash
npm run dev
```

**Option B: Run separately:**

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

## Step 6: Verify Installation

1. **Backend Health Check:**
   - Open: http://localhost:3001/health
   - Should see: `{"status":"ok","timestamp":"..."}`

2. **Frontend:**
   - Open: http://localhost:3000
   - Should see the dashboard

## Step 7: Test Webhook (Optional)

Test a webhook endpoint:

```bash
curl -X POST http://localhost:3001/webhook/linkedin-search-export \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "title": "Test Title",
    "company": "Test Company",
    "linkedin_url": "https://www.linkedin.com/in/test/"
  }'
```

Then check http://localhost:3000/leads - you should see the test lead!

## Next Steps

1. **Configure PhantomBuster:**
   - See [WEBHOOK_EXAMPLES.md](./WEBHOOK_EXAMPLES.md)
   - Set up webhook URLs in your agents

2. **Create a Campaign:**
   - Go to http://localhost:3000/campaigns
   - Create your first campaign

3. **Start Tracking Leads:**
   - Import leads via Search Export webhook
   - Send outreach via Outreach webhook
   - Track replies via Inbox Scraper webhook

## Troubleshooting

### Database Connection Error

- Verify DATABASE_URL is correct
- Check PostgreSQL is running
- Ensure database exists

### Port Already in Use

- Backend: Change PORT in `backend/.env`
- Frontend: Change port in `frontend/package.json` scripts

### Prisma Errors

```bash
cd backend
npx prisma generate
npx prisma migrate reset  # WARNING: Deletes all data
npx prisma migrate dev
```

### Frontend Can't Connect to Backend

- Verify `NEXT_PUBLIC_API_URL` in `frontend/.env.local`
- Check backend is running on correct port
- Check CORS settings in `backend/src/index.ts`

## Need Help?

- Check [README.md](./README.md) for detailed docs
- See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API reference
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system overview

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment instructions.

