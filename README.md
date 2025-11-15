# LeadLink - Lead Tracking & Outreach Dashboard

A full-stack production-ready system for tracking LinkedIn leads and managing outreach campaigns with PhantomBuster integration.

## 🏗️ Architecture

### Tech Stack

**Backend:**
- Node.js with Express
- TypeScript
- PostgreSQL with Prisma ORM
- RESTful API with webhook endpoints

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Shadcn UI components
- Recharts for data visualization

**Database:**
- PostgreSQL (production)
- Prisma for schema management and migrations

## 📁 Project Structure

```
LeadLink/
├── backend/
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utility functions
│   │   └── index.ts         # Express server
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
├── frontend/
│   ├── app/                 # Next.js app router pages
│   ├── components/          # React components
│   ├── lib/                # Utilities and API client
│   └── package.json
└── package.json            # Root workspace config
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Git

### Installation

1. **Clone and install dependencies:**

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

2. **Set up the database:**

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env and set your DATABASE_URL
# Example: DATABASE_URL="postgresql://user:password@localhost:5432/leadlink?schema=public"

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

3. **Configure environment variables:**

**Backend (.env):**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/leadlink?schema=public"
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

4. **Start development servers:**

```bash
# From root directory
npm run dev

# Or run separately:
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

5. **Access the application:**

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Health Check: http://localhost:3001/health

## 🔗 PhantomBuster Integration

### Webhook Endpoints

Configure these URLs in your PhantomBuster agents:

1. **LinkedIn Outreach**
   - URL: `http://your-domain.com/webhook/linkedin-outreach`
   - Method: POST

2. **LinkedIn Message Sender**
   - URL: `http://your-domain.com/webhook/linkedin-message-sender`
   - Method: POST

3. **LinkedIn Inbox Scraper**
   - URL: `http://your-domain.com/webhook/linkedin-inbox-scraper`
   - Method: POST

4. **LinkedIn Search Export**
   - URL: `http://your-domain.com/webhook/linkedin-search-export`
   - Method: POST

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed payload examples.

## 📊 Features

### Dashboard
- Real-time KPI cards (total leads, outreach sent, replies, etc.)
- Outreach funnel visualization
- Daily activity timeline
- Campaign performance charts

### Leads Management
- Comprehensive leads table with all fields
- Advanced filtering (temperature, campaign, reply status, etc.)
- Bulk actions
- Edit lead information
- View lead details
- Export to CSV

### Campaigns
- Create and manage campaigns
- Track leads by campaign
- Campaign performance metrics

### Lead Classification
- Automatic sentiment analysis of replies
- Warm/Cold/No Response classification
- Rules-based classification system

## 🗄️ Database Schema

See `backend/prisma/schema.prisma` for the complete schema. Key models:

- **Lead**: Main lead entity with all tracking fields
- **Campaign**: Campaign organization

## 📝 API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference.

## 🚢 Deployment

### Backend (Railway/Render)

1. **Set up PostgreSQL database:**
   - Create a PostgreSQL database on Railway or Render
   - Copy the connection string

2. **Deploy backend:**
   - Connect your GitHub repo
   - Set environment variables:
     - `DATABASE_URL` (from step 1)
     - `PORT=3001`
     - `NODE_ENV=production`
     - `CORS_ORIGIN=https://your-frontend-domain.com`
   - Build command: `cd backend && npm install && npm run build`
   - Start command: `cd backend && npm start`

3. **Run migrations:**
   ```bash
   cd backend
   npx prisma migrate deploy
   ```

### Frontend (Vercel)

1. **Import project to Vercel**
2. **Set environment variables:**
   - `NEXT_PUBLIC_API_URL=https://your-backend-domain.com`
3. **Deploy**

### Update Webhook URLs

After deployment, update your PhantomBuster agents with the production webhook URLs:
- `https://your-backend-domain.com/webhook/linkedin-outreach`
- `https://your-backend-domain.com/webhook/linkedin-message-sender`
- `https://your-backend-domain.com/webhook/linkedin-inbox-scraper`
- `https://your-backend-domain.com/webhook/linkedin-search-export`

## 🧪 Testing Webhooks Locally

Use a tool like [ngrok](https://ngrok.com/) to expose your local backend:

```bash
ngrok http 3001
```

Then use the ngrok URL in your PhantomBuster webhook configuration.

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Shadcn UI](https://ui.shadcn.com/)
- [PhantomBuster Documentation](https://www.phantombuster.com/docs)

## 🤝 Contributing

This is a production-ready system. Feel free to extend it with:
- Authentication/Authorization
- User management
- Email notifications
- Advanced analytics
- Integration with other tools

## 📄 License

MIT

