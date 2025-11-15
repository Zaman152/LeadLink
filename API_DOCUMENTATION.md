# LeadLink API Documentation

Complete API reference for the LeadLink backend.

## Base URL

- Development: `http://localhost:3001`
- Production: `https://your-backend-domain.com`

## Authentication

Currently, the API does not require authentication. For production, implement authentication middleware.

## Webhook Endpoints

### 1. LinkedIn Outreach Webhook

**Endpoint:** `POST /webhook/linkedin-outreach`

**Description:** Receives data from the LinkedIn Outreach PhantomBuster agent when connection requests are sent.

**Request Body:**
```json
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "name": "John Doe",
  "job_title": "Software Engineer",
  "company": "Tech Corp",
  "connection_request_sent": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "leadId": "clx1234567890"
}
```

**Fields:**
- `profile_url` (required): LinkedIn profile URL
- `name` (optional): Lead's name
- `job_title` (optional): Job title
- `company` (optional): Company name
- `connection_request_sent` (optional): Boolean flag
- `timestamp` (optional): ISO timestamp

---

### 2. LinkedIn Message Sender Webhook

**Endpoint:** `POST /webhook/linkedin-message-sender`

**Description:** Receives data from the LinkedIn Message Sender PhantomBuster agent when follow-up messages are sent.

**Request Body:**
```json
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_sent": true,
  "message_content": "Hi John, I'd love to connect and discuss how we can help your company.",
  "message_timestamp": "2024-01-16T14:20:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "leadId": "clx1234567890"
}
```

**Fields:**
- `profile_url` (required): LinkedIn profile URL
- `message_sent` (optional): Boolean flag
- `message_content` (optional): Message text
- `message_timestamp` (optional): ISO timestamp

---

### 3. LinkedIn Inbox Scraper Webhook

**Endpoint:** `POST /webhook/linkedin-inbox-scraper`

**Description:** Receives reply data from the LinkedIn Inbox Scraper PhantomBuster agent. Automatically classifies lead temperature based on reply content.

**Request Body:**
```json
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_text": "Hi! Yes, I'm interested. Can you send me more details?",
  "reply_timestamp": "2024-01-17T09:15:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "leadId": "clx1234567890"
}
```

**Fields:**
- `profile_url` (required): LinkedIn profile URL
- `message_text` (optional): Reply message text
- `reply_timestamp` (optional): ISO timestamp

**Lead Classification:**
The system automatically classifies leads as:
- **Warm**: Contains positive keywords (interested, yes, call, etc.)
- **Cold**: Contains negative keywords (not interested, no thanks, etc.)
- **No Response**: No reply or doesn't match keywords

---

### 4. LinkedIn Search Export Webhook

**Endpoint:** `POST /webhook/linkedin-search-export`

**Description:** Receives bulk lead data from the LinkedIn Search Export PhantomBuster agent. Supports both single lead and array of leads.

**Request Body (Single Lead):**
```json
{
  "name": "Jane Smith",
  "title": "Marketing Director",
  "company": "Marketing Inc",
  "linkedin_url": "https://www.linkedin.com/in/janesmith/",
  "location": "San Francisco, CA",
  "domain": "marketinginc.com",
  "email": "jane@marketinginc.com",
  "phone": "+1-555-0123"
}
```

**Request Body (Bulk Import):**
```json
[
  {
    "name": "Jane Smith",
    "title": "Marketing Director",
    "company": "Marketing Inc",
    "linkedin_url": "https://www.linkedin.com/in/janesmith/",
    "location": "San Francisco, CA"
  },
  {
    "name": "Bob Johnson",
    "title": "CEO",
    "company": "StartupXYZ",
    "linkedin_url": "https://www.linkedin.com/in/bobjohnson/",
    "location": "New York, NY"
  }
]
```

**Response (Single):**
```json
{
  "success": true,
  "imported": 1,
  "results": [
    {
      "success": true,
      "leadId": "clx1234567890"
    }
  ]
}
```

**Response (Bulk):**
```json
{
  "success": true,
  "imported": 2,
  "results": [
    {
      "success": true,
      "leadId": "clx1234567890"
    },
    {
      "success": true,
      "leadId": "clx0987654321"
    }
  ]
}
```

**Fields:**
- `linkedin_url` (required): LinkedIn profile URL (used as unique identifier)
- `name` (optional): Lead's name
- `title` (optional): Job title
- `company` (optional): Company name
- `location` (optional): Location
- `domain` (optional): Company domain
- `email` (optional): Email address
- `phone` (optional): Phone number

---

## Lead Management Endpoints

### Get All Leads

**Endpoint:** `GET /api/leads`

**Query Parameters:**
- `temperature` (optional): Filter by temperature (`warm`, `cold`, `no_response`)
- `campaignId` (optional): Filter by campaign ID
- `hasEmail` (optional): Filter by email presence (`true`/`false`)
- `hasReply` (optional): Filter by reply presence (`true`/`false`)
- `outreachSent` (optional): Filter by outreach status (`true`/`false`)
- `messageSent` (optional): Filter by message status (`true`/`false`)
- `search` (optional): Search in name, company, title, email

**Example:**
```
GET /api/leads?temperature=warm&hasReply=true&search=john
```

**Response:**
```json
[
  {
    "id": "clx1234567890",
    "name": "John Doe",
    "linkedinUrl": "https://www.linkedin.com/in/johndoe/",
    "company": "Tech Corp",
    "title": "Software Engineer",
    "email": "john@techcorp.com",
    "phone": null,
    "location": "San Francisco, CA",
    "domain": "techcorp.com",
    "fromSearchExport": true,
    "outreachSent": true,
    "connectionRequestSent": true,
    "messageSent": true,
    "messageContent": "Hi John...",
    "replyText": "Yes, I'm interested!",
    "replyTimestamp": "2024-01-17T09:15:00Z",
    "leadTemperature": "warm",
    "campaignId": "clx9876543210",
    "campaign": {
      "id": "clx9876543210",
      "name": "Q1 2024 Outreach"
    },
    "notes": "Very responsive",
    "lastUpdated": "2024-01-17T09:15:00Z",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-17T09:15:00Z"
  }
]
```

---

### Get Single Lead

**Endpoint:** `GET /api/leads/:id`

**Response:**
```json
{
  "id": "clx1234567890",
  "name": "John Doe",
  "linkedinUrl": "https://www.linkedin.com/in/johndoe/",
  // ... all lead fields
}
```

---

### Update Lead

**Endpoint:** `PUT /api/leads/:id`

**Request Body:**
```json
{
  "name": "John Doe Updated",
  "email": "john.new@techcorp.com",
  "phone": "+1-555-9999",
  "notes": "Updated notes",
  "leadTemperature": "warm"
}
```

**Response:**
```json
{
  "id": "clx1234567890",
  "name": "John Doe Updated",
  // ... updated lead fields
}
```

---

### Delete Lead

**Endpoint:** `DELETE /api/leads/:id`

**Response:**
```json
{
  "success": true
}
```

---

### Bulk Update Leads

**Endpoint:** `POST /api/leads/bulk-update`

**Request Body:**
```json
{
  "ids": ["clx1234567890", "clx0987654321"],
  "data": {
    "leadTemperature": "warm",
    "campaignId": "clx9876543210"
  }
}
```

**Response:**
```json
{
  "count": 2
}
```

---

### Bulk Delete Leads

**Endpoint:** `POST /api/leads/bulk-delete`

**Request Body:**
```json
{
  "ids": ["clx1234567890", "clx0987654321"]
}
```

**Response:**
```json
{
  "count": 2
}
```

---

### Export Leads to CSV

**Endpoint:** `GET /api/leads/export/csv`

**Query Parameters:** Same as Get All Leads

**Response:** CSV file download

---

## Dashboard Endpoints

### Get Dashboard Metrics

**Endpoint:** `GET /api/dashboard`

**Response:**
```json
{
  "kpis": {
    "totalLeads": 150,
    "searchExportLeads": 120,
    "outreachSent": 100,
    "messageSent": 80,
    "repliesScraped": 45,
    "warmLeads": 30,
    "coldLeads": 10,
    "noResponseLeads": 110
  },
  "dailyActivity": [
    {
      "date": "2024-01-15",
      "count": 5
    },
    {
      "date": "2024-01-16",
      "count": 8
    }
  ],
  "funnel": [
    {
      "stage": "Outreach Sent",
      "count": 100
    },
    {
      "stage": "Message Sent",
      "count": 80
    },
    {
      "stage": "Replied",
      "count": 45
    }
  ],
  "campaignPerformance": [
    {
      "campaignId": "clx9876543210",
      "campaignName": "Q1 2024 Outreach",
      "leadCount": 50
    }
  ]
}
```

---

## Campaign Endpoints

### Get All Campaigns

**Endpoint:** `GET /api/campaigns`

**Response:**
```json
[
  {
    "id": "clx9876543210",
    "name": "Q1 2024 Outreach",
    "description": "First quarter outreach campaign",
    "leadCount": 50,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

---

### Get Single Campaign

**Endpoint:** `GET /api/campaigns/:id`

**Response:**
```json
{
  "id": "clx9876543210",
  "name": "Q1 2024 Outreach",
  "description": "First quarter outreach campaign",
  "leadCount": 50,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### Create Campaign

**Endpoint:** `POST /api/campaigns`

**Request Body:**
```json
{
  "name": "Q2 2024 Outreach",
  "description": "Second quarter campaign"
}
```

**Response:**
```json
{
  "id": "clx1111111111",
  "name": "Q2 2024 Outreach",
  "description": "Second quarter campaign",
  "createdAt": "2024-01-20T10:00:00Z",
  "updatedAt": "2024-01-20T10:00:00Z"
}
```

---

### Update Campaign

**Endpoint:** `PUT /api/campaigns/:id`

**Request Body:**
```json
{
  "name": "Q2 2024 Outreach Updated",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "id": "clx1111111111",
  "name": "Q2 2024 Outreach Updated",
  "description": "Updated description",
  "updatedAt": "2024-01-21T10:00:00Z"
}
```

---

### Delete Campaign

**Endpoint:** `DELETE /api/campaigns/:id`

**Response:**
```json
{
  "success": true
}
```

---

## Health Check

**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:00:00Z"
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

**400 Bad Request:**
```json
{
  "error": "Invalid payload",
  "details": [
    {
      "path": ["profile_url"],
      "message": "Required"
    }
  ]
}
```

**404 Not Found:**
```json
{
  "error": "Lead not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error"
}
```

---

## Example Webhook Payloads

### Example 1: Complete Outreach Flow

**Step 1: Search Export**
```json
POST /webhook/linkedin-search-export
{
  "name": "John Doe",
  "title": "VP of Sales",
  "company": "Acme Corp",
  "linkedin_url": "https://www.linkedin.com/in/johndoe/",
  "location": "New York, NY",
  "email": "john@acmecorp.com"
}
```

**Step 2: Outreach Sent**
```json
POST /webhook/linkedin-outreach
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "name": "John Doe",
  "connection_request_sent": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Step 3: Message Sent**
```json
POST /webhook/linkedin-message-sender
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_sent": true,
  "message_content": "Hi John, I'd love to connect!",
  "message_timestamp": "2024-01-16T14:20:00Z"
}
```

**Step 4: Reply Received**
```json
POST /webhook/linkedin-inbox-scraper
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_text": "Hi! Yes, I'm interested. Let's schedule a call.",
  "reply_timestamp": "2024-01-17T09:15:00Z"
}
```

The system will automatically:
1. Create/update the lead
2. Merge all data by LinkedIn URL
3. Classify as "warm" based on reply content
4. Update all status flags

---

## Notes

- All timestamps are in ISO 8601 format
- LinkedIn URLs are used as unique identifiers for leads
- The system automatically merges data from different webhooks using LinkedIn URL
- Lead temperature is automatically classified when replies are received
- All endpoints support CORS from configured origins

