# LeadLink Architecture

Complete architecture overview of the LeadLink system.

## System Overview

LeadLink is a full-stack lead tracking and outreach management system that integrates with PhantomBuster agents to automatically track LinkedIn leads through the entire outreach funnel.

```
┌─────────────────┐
│  PhantomBuster   │
│     Agents      │
└────────┬────────┘
         │
         │ Webhooks (POST)
         │
         ▼
┌─────────────────┐
│   Backend API   │
│   (Express)     │
└────────┬────────┘
         │
         │ Prisma ORM
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│    Database     │
└─────────────────┘
         │
         │ REST API
         │
         ▼
┌─────────────────┐
│  Frontend App   │
│   (Next.js)     │
└─────────────────┘
```

## Component Architecture

### Backend (Node.js + Express)

```
backend/
├── src/
│   ├── index.ts              # Express server setup
│   ├── routes/
│   │   ├── webhooks.ts       # 4 webhook endpoints
│   │   ├── leads.ts          # Lead CRUD operations
│   │   ├── dashboard.ts      # Dashboard metrics
│   │   └── campaigns.ts      # Campaign management
│   ├── services/
│   │   └── leadService.ts    # Business logic for leads
│   └── utils/
│       └── leadClassification.ts  # Temperature classification
├── prisma/
│   └── schema.prisma         # Database schema
└── package.json
```

**Key Responsibilities:**
- Receive webhook data from PhantomBuster
- Merge lead data by LinkedIn URL
- Classify lead temperature
- Provide REST API for frontend
- Aggregate dashboard metrics

### Frontend (Next.js 14)

```
frontend/
├── app/
│   ├── layout.tsx            # Root layout with sidebar
│   ├── page.tsx              # Dashboard page
│   ├── leads/
│   │   └── page.tsx          # Leads management page
│   ├── campaigns/
│   │   └── page.tsx          # Campaigns page
│   └── settings/
│       └── page.tsx          # Settings page
├── components/
│   ├── ui/                   # Shadcn UI components
│   ├── layout/
│   │   └── Sidebar.tsx       # Navigation sidebar
│   ├── dashboard/            # Dashboard charts
│   └── leads/                # Lead management components
├── lib/
│   ├── api.ts                # API client
│   └── utils.ts              # Utilities
└── package.json
```

**Key Responsibilities:**
- Display dashboard with KPIs and charts
- Manage leads (view, edit, filter, export)
- Manage campaigns
- Show webhook configuration

### Database (PostgreSQL)

**Schema:**
- `Campaign`: Campaign organization
- `Lead`: Main lead entity with all tracking fields

**Key Features:**
- LinkedIn URL as unique identifier
- Automatic timestamps (createdAt, updatedAt, lastUpdated)
- Indexes on frequently queried fields
- Foreign key relationships

## Data Flow

### 1. Lead Import Flow

```
LinkedIn Search Export Agent
    │
    │ POST /webhook/linkedin-search-export
    │
    ▼
Backend receives lead data
    │
    │ findOrCreateLead()
    │
    ▼
Database: Create/Update Lead
    │
    │ fromSearchExport = true
    │
    ▼
Frontend: Dashboard updates
```

### 2. Outreach Flow

```
LinkedIn Outreach Agent
    │
    │ POST /webhook/linkedin-outreach
    │
    ▼
Backend: Update lead
    │
    │ outreachSent = true
    │ connectionRequestSent = true
    │
    ▼
Database: Update Lead
    │
    ▼
Frontend: Dashboard metrics update
```

### 3. Message Flow

```
LinkedIn Message Sender Agent
    │
    │ POST /webhook/linkedin-message-sender
    │
    ▼
Backend: Update lead
    │
    │ messageSent = true
    │ messageContent = "..."
    │
    ▼
Database: Update Lead
```

### 4. Reply Classification Flow

```
LinkedIn Inbox Scraper Agent
    │
    │ POST /webhook/linkedin-inbox-scraper
    │
    ▼
Backend: Update lead + Classify
    │
    │ replyText = "..."
    │ replyTimestamp = "..."
    │
    │ classifyLeadTemperature()
    │   ├─ Check for warm keywords
    │   ├─ Check for cold keywords
    │   └─ Set leadTemperature
    │
    ▼
Database: Update Lead
    │
    ▼
Frontend: Lead temperature badge updates
```

## Lead Classification Logic

### Rules-Based Classification

Located in `backend/src/utils/leadClassification.ts`:

1. **Warm Lead Indicators:**
   - Positive keywords: "interested", "yes", "call", "schedule", etc.
   - Questions asking for more info
   - Substantial replies (>20 chars)

2. **Cold Lead Indicators:**
   - Negative keywords: "not interested", "no thanks", "unsubscribe", etc.
   - Explicit rejection

3. **No Response:**
   - No reply text
   - Doesn't match warm/cold patterns

### Classification Algorithm

```typescript
function classifyLeadTemperature(replyText):
  if no replyText:
    return "no_response"
  
  text = replyText.toLowerCase()
  
  if contains cold keywords:
    return "cold"
  
  if contains warm keywords:
    return "warm"
  
  if text.length < 20:
    return "cold"
  
  return "warm"  // Default to warm for substantial replies
```

## API Design

### RESTful Endpoints

**Webhooks (POST):**
- `/webhook/linkedin-outreach`
- `/webhook/linkedin-message-sender`
- `/webhook/linkedin-inbox-scraper`
- `/webhook/linkedin-search-export`

**Leads (CRUD):**
- `GET /api/leads` - List with filters
- `GET /api/leads/:id` - Get single
- `PUT /api/leads/:id` - Update
- `DELETE /api/leads/:id` - Delete
- `POST /api/leads/bulk-update` - Bulk update
- `POST /api/leads/bulk-delete` - Bulk delete
- `GET /api/leads/export/csv` - Export

**Dashboard:**
- `GET /api/dashboard` - Aggregated metrics

**Campaigns:**
- `GET /api/campaigns` - List
- `GET /api/campaigns/:id` - Get single
- `POST /api/campaigns` - Create
- `PUT /api/campaigns/:id` - Update
- `DELETE /api/campaigns/:id` - Delete

### Data Merging Strategy

**Unique Identifier:** LinkedIn URL

**Merge Logic:**
1. Check if lead exists by `linkedinUrl`
2. If exists: Update with new data (merge fields)
3. If not: Create new lead
4. Preserve existing data, only update provided fields

**Example:**
```
Lead exists: { name: "John", email: "john@example.com" }
Update with: { name: "John Doe", phone: "555-1234" }
Result: { name: "John Doe", email: "john@example.com", phone: "555-1234" }
```

## Frontend Architecture

### State Management

- **Server State:** Fetched via API calls
- **Client State:** React useState hooks
- **No global state library** (can add Redux/Zustand if needed)

### Component Structure

**Pages:**
- Dashboard: KPI cards + charts
- Leads: Table with filters
- Campaigns: CRUD interface
- Settings: Webhook configuration

**Components:**
- Reusable UI components (Shadcn)
- Feature-specific components (dashboard charts, lead dialogs)
- Layout components (sidebar)

### Data Fetching

- Client-side fetching with `fetch` API
- No SSR/SSG (can be added for performance)
- Real-time updates via manual refresh

## Security Considerations

### Current Implementation

- CORS configured for frontend origin
- Input validation with Zod
- SQL injection protection via Prisma
- Type-safe API with TypeScript

### Recommended Additions

1. **Authentication:**
   - JWT tokens
   - User sessions
   - Role-based access control

2. **Webhook Security:**
   - Signature verification
   - Secret tokens
   - IP whitelisting

3. **Rate Limiting:**
   - Prevent abuse
   - Protect endpoints

4. **Data Validation:**
   - Enhanced input sanitization
   - XSS protection

## Scalability

### Current Limitations

- Single database instance
- No caching layer
- No background jobs
- Synchronous webhook processing

### Scaling Strategies

1. **Database:**
   - Connection pooling (Prisma handles this)
   - Read replicas for analytics
   - Partitioning for large datasets

2. **Backend:**
   - Horizontal scaling (stateless)
   - Load balancing
   - Caching (Redis) for dashboard metrics

3. **Frontend:**
   - CDN for static assets (Vercel)
   - ISR for dashboard page
   - Optimistic updates

4. **Background Jobs:**
   - Queue system (Bull/BullMQ)
   - Process webhooks asynchronously
   - Scheduled tasks (update no_response status)

## Monitoring & Observability

### Recommended Tools

1. **Error Tracking:**
   - Sentry
   - LogRocket

2. **Performance:**
   - Vercel Analytics
   - New Relic / Datadog

3. **Logging:**
   - Winston / Pino
   - Centralized logging (Logtail)

4. **Metrics:**
   - Custom dashboard metrics endpoint
   - Database query monitoring
   - API response times

## Future Enhancements

1. **Real-time Updates:**
   - WebSocket/SSE for live dashboard
   - Push notifications

2. **Advanced Analytics:**
   - Conversion rates
   - Response time analysis
   - Campaign ROI

3. **Integrations:**
   - CRM sync (Salesforce, HubSpot)
   - Email marketing (Mailchimp)
   - Calendar scheduling

4. **AI Features:**
   - Sentiment analysis (ML-based)
   - Reply suggestions
   - Lead scoring

5. **Automation:**
   - Auto-follow-up sequences
   - Lead nurturing workflows
   - Automated email sending

## Technology Choices

### Why These Technologies?

**Backend: Express + TypeScript:**
- Simple, flexible
- Large ecosystem
- Easy to deploy
- Type safety

**Database: PostgreSQL + Prisma:**
- Reliable, performant
- Type-safe queries
- Great migrations
- ACID compliance

**Frontend: Next.js + React:**
- Modern React patterns
- Great DX
- Easy deployment (Vercel)
- Server components (future)

**UI: Tailwind + Shadcn:**
- Fast development
- Consistent design
- Accessible components
- Customizable

## Development Workflow

1. **Local Development:**
   - Backend: `npm run dev` (port 3001)
   - Frontend: `npm run dev` (port 3000)
   - Database: Local PostgreSQL

2. **Testing:**
   - Use ngrok for webhook testing
   - Postman/curl for API testing
   - Manual testing in browser

3. **Deployment:**
   - Backend: Railway/Render
   - Frontend: Vercel
   - Database: Managed PostgreSQL

4. **Migrations:**
   - Prisma migrations
   - Run in production: `prisma migrate deploy`

