# PhantomBuster Webhook Configuration Examples

This document provides example payloads and configuration steps for each PhantomBuster agent.

## 1. LinkedIn Outreach Agent

### PhantomBuster Configuration

1. **In PhantomBuster, go to your LinkedIn Outreach agent**
2. **Navigate to "Webhooks" or "API" section**
3. **Add a webhook action:**
   - Method: `POST`
   - URL: `https://your-backend-domain.com/webhook/linkedin-outreach`
   - Content-Type: `application/json`

### Example Payload

```json
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "name": "John Doe",
  "job_title": "VP of Sales",
  "company": "Acme Corporation",
  "connection_request_sent": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### PhantomBuster Action Configuration

If using PhantomBuster's webhook action, configure it to send:

```javascript
{
  "profile_url": "{{profileUrl}}",
  "name": "{{firstName}} {{lastName}}",
  "job_title": "{{jobTitle}}",
  "company": "{{company}}",
  "connection_request_sent": true,
  "timestamp": "{{timestamp}}"
}
```

---

## 2. LinkedIn Message Sender Agent

### PhantomBuster Configuration

1. **In your LinkedIn Message Sender agent**
2. **Add webhook action after message is sent**
3. **Configure:**
   - Method: `POST`
   - URL: `https://your-backend-domain.com/webhook/linkedin-message-sender`

### Example Payload

```json
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_sent": true,
  "message_content": "Hi John, I'd love to connect and discuss how we can help your company scale. Are you available for a quick call this week?",
  "message_timestamp": "2024-01-16T14:20:00Z"
}
```

### PhantomBuster Action Configuration

```javascript
{
  "profile_url": "{{profileUrl}}",
  "message_sent": true,
  "message_content": "{{messageText}}",
  "message_timestamp": "{{timestamp}}"
}
```

---

## 3. LinkedIn Inbox Scraper Agent

### PhantomBuster Configuration

1. **In your LinkedIn Inbox Scraper agent**
2. **Add webhook action for each reply found**
3. **Configure:**
   - Method: `POST`
   - URL: `https://your-backend-domain.com/webhook/linkedin-inbox-scraper`

### Example Payload (Warm Lead)

```json
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_text": "Hi! Yes, I'm interested. Can you send me more details? I'd love to schedule a call.",
  "reply_timestamp": "2024-01-17T09:15:00Z"
}
```

### Example Payload (Cold Lead)

```json
{
  "profile_url": "https://www.linkedin.com/in/janedoe/",
  "message_text": "Thanks but I'm not interested right now. Please remove me from your list.",
  "reply_timestamp": "2024-01-17T11:30:00Z"
}
```

### PhantomBuster Action Configuration

```javascript
{
  "profile_url": "{{profileUrl}}",
  "message_text": "{{messageText}}",
  "reply_timestamp": "{{timestamp}}"
}
```

**Note:** The system automatically classifies leads as warm/cold based on reply content.

---

## 4. LinkedIn Search Export Agent

### PhantomBuster Configuration

1. **In your LinkedIn Search Export agent**
2. **Add webhook action to send results**
3. **Configure:**
   - Method: `POST`
   - URL: `https://your-backend-domain.com/webhook/linkedin-search-export`

### Example Payload (Single Lead)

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

### Example Payload (Bulk Import - Array)

```json
[
  {
    "name": "Jane Smith",
    "title": "Marketing Director",
    "company": "Marketing Inc",
    "linkedin_url": "https://www.linkedin.com/in/janesmith/",
    "location": "San Francisco, CA",
    "domain": "marketinginc.com",
    "email": "jane@marketinginc.com"
  },
  {
    "name": "Bob Johnson",
    "title": "CEO",
    "company": "StartupXYZ",
    "linkedin_url": "https://www.linkedin.com/in/bobjohnson/",
    "location": "New York, NY",
    "domain": "startupxyz.com",
    "email": "bob@startupxyz.com"
  },
  {
    "name": "Alice Williams",
    "title": "CTO",
    "company": "TechSolutions",
    "linkedin_url": "https://www.linkedin.com/in/alicewilliams/",
    "location": "Austin, TX"
  }
]
```

### PhantomBuster Action Configuration (Single)

```javascript
{
  "name": "{{firstName}} {{lastName}}",
  "title": "{{jobTitle}}",
  "company": "{{company}}",
  "linkedin_url": "{{profileUrl}}",
  "location": "{{location}}",
  "domain": "{{companyDomain}}",
  "email": "{{email}}",
  "phone": "{{phone}}"
}
```

### PhantomBuster Action Configuration (Bulk)

For bulk imports, configure PhantomBuster to send an array. The exact syntax depends on your PhantomBuster agent setup. You may need to:

1. Collect all results in an array
2. Send the entire array in one webhook call
3. Or send individual webhooks for each result (the system handles both)

---

## Testing Webhooks Locally

### Using cURL

**Test LinkedIn Outreach:**
```bash
curl -X POST http://localhost:3001/webhook/linkedin-outreach \
  -H "Content-Type: application/json" \
  -d '{
    "profile_url": "https://www.linkedin.com/in/test/",
    "name": "Test User",
    "job_title": "Test Title",
    "company": "Test Company",
    "connection_request_sent": true
  }'
```

**Test LinkedIn Message Sender:**
```bash
curl -X POST http://localhost:3001/webhook/linkedin-message-sender \
  -H "Content-Type: application/json" \
  -d '{
    "profile_url": "https://www.linkedin.com/in/test/",
    "message_sent": true,
    "message_content": "Test message",
    "message_timestamp": "2024-01-15T10:30:00Z"
  }'
```

**Test LinkedIn Inbox Scraper:**
```bash
curl -X POST http://localhost:3001/webhook/linkedin-inbox-scraper \
  -H "Content-Type: application/json" \
  -d '{
    "profile_url": "https://www.linkedin.com/in/test/",
    "message_text": "Yes, I am interested!",
    "reply_timestamp": "2024-01-16T09:15:00Z"
  }'
```

**Test LinkedIn Search Export:**
```bash
curl -X POST http://localhost:3001/webhook/linkedin-search-export \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "title": "Test Title",
    "company": "Test Company",
    "linkedin_url": "https://www.linkedin.com/in/test/",
    "location": "Test Location"
  }'
```

### Using Postman

1. Create a new POST request
2. Set URL to your webhook endpoint
3. Set Headers: `Content-Type: application/json`
4. In Body, select "raw" and "JSON"
5. Paste the example payload
6. Send request

### Using ngrok for Local Testing

1. **Install ngrok:**
   ```bash
   npm install -g ngrok
   # or download from ngrok.com
   ```

2. **Start your backend:**
   ```bash
   cd backend
   npm run dev
   ```

3. **Expose local backend:**
   ```bash
   ngrok http 3001
   ```

4. **Use ngrok URL in PhantomBuster:**
   - Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
   - Use: `https://abc123.ngrok.io/webhook/linkedin-outreach`

---

## Complete Workflow Example

Here's a complete example of how data flows through the system:

### Step 1: Import Leads (Search Export)

```json
POST /webhook/linkedin-search-export
[
  {
    "name": "John Doe",
    "title": "VP of Sales",
    "company": "Acme Corp",
    "linkedin_url": "https://www.linkedin.com/in/johndoe/",
    "location": "New York, NY",
    "email": "john@acmecorp.com"
  }
]
```

**Result:** Lead is created with `fromSearchExport: true`

### Step 2: Send Connection Request (Outreach)

```json
POST /webhook/linkedin-outreach
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "name": "John Doe",
  "connection_request_sent": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Result:** Lead is updated with `outreachSent: true`, `connectionRequestSent: true`

### Step 3: Send Follow-up Message (Message Sender)

```json
POST /webhook/linkedin-message-sender
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_sent": true,
  "message_content": "Hi John, I'd love to connect!",
  "message_timestamp": "2024-01-16T14:20:00Z"
}
```

**Result:** Lead is updated with `messageSent: true`, `messageContent` stored

### Step 4: Receive Reply (Inbox Scraper)

```json
POST /webhook/linkedin-inbox-scraper
{
  "profile_url": "https://www.linkedin.com/in/johndoe/",
  "message_text": "Hi! Yes, I'm interested. Let's schedule a call.",
  "reply_timestamp": "2024-01-17T09:15:00Z"
}
```

**Result:** 
- Lead is updated with `replyText` and `replyTimestamp`
- Lead temperature automatically set to `"warm"` (based on keywords: "interested", "yes", "call")
- Dashboard metrics updated

---

## Troubleshooting

### Webhook Not Receiving Data

1. **Check URL is correct:**
   - Verify no typos
   - Check for trailing slashes
   - Ensure HTTPS in production

2. **Check PhantomBuster logs:**
   - Look for webhook errors
   - Verify payload format

3. **Check backend logs:**
   - Look for incoming requests
   - Check for validation errors

### Data Not Merging Correctly

- Ensure `profile_url` / `linkedin_url` matches exactly across all webhooks
- LinkedIn URLs are case-sensitive
- Check for URL encoding issues

### Lead Temperature Not Updating

- Verify `message_text` is being sent in Inbox Scraper webhook
- Check backend logs for classification logic
- Manually update temperature in dashboard if needed

---

## Best Practices

1. **Always include profile_url/linkedin_url:**
   - This is the unique identifier
   - Required for data merging

2. **Include timestamps:**
   - Helps track timing
   - Useful for analytics

3. **Send data immediately:**
   - Don't batch too many operations
   - Real-time updates are better

4. **Handle errors gracefully:**
   - PhantomBuster should retry on failure
   - Monitor webhook success rates

5. **Test before production:**
   - Use ngrok for local testing
   - Verify all 4 webhooks work
   - Check data appears in dashboard

