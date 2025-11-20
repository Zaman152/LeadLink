# Google Calendar Integration - Setup Guide

## Environment Variables

Add these to your `frontend/.env.local` file:

```env
# Supabase (Server-side)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Supabase (Client-side)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here

# Google OAuth
GOOGLE_CLIENT_ID=195086505188-utd8et3f2c63fn5vgpt238h10c2am8j3.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"
```

**⚠️ SECURITY NOTE:** The credentials above were provided in your request. If these credentials were publicly exposed, you should:
1. Rotate them in [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Update your `.env.local` with new credentials
3. Never commit `.env.local` to version control

## Database Setup

Run the SQL script in Supabase SQL Editor:

```sql
-- From GOOGLE_CALENDAR_SETUP.sql
DROP TABLE IF EXISTS google_tokens CASCADE;

CREATE TABLE google_tokens (
  user_id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  scope TEXT,
  token_type TEXT DEFAULT 'Bearer',
  expiry_date BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_google_tokens_user_id ON google_tokens(user_id);

ALTER TABLE google_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow service role full access"
ON google_tokens
FOR ALL
USING (true)
WITH CHECK (true);
```

## Testing Commands

### 1. Test OAuth URL Generation

```bash
curl http://localhost:3000/api/google/auth/url
```

**Expected Response:**
```json
{
  "ok": true,
  "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=..."
}
```

### 2. Test Calendar Events (Before Auth)

```bash
curl http://localhost:3000/api/google/calendar/events
```

**Expected Response (if not authenticated):**
```json
{
  "ok": false,
  "error": "no-auth"
}
```

### 3. Complete OAuth Flow

1. Visit the URL returned from `/api/google/auth/url` in your browser
2. Complete Google OAuth consent
3. Google will redirect to `/api/google/auth/callback?code=...`
4. The callback will save tokens and redirect to `/dashboard`

### 4. Test Calendar Events (After Auth)

```bash
curl http://localhost:3000/api/google/calendar/events
```

**Expected Response:**
```json
{
  "ok": true,
  "items": [
    {
      "id": "...",
      "summary": "Meeting",
      "start": { "dateTime": "2024-01-18T15:00:00Z" },
      "end": { "dateTime": "2024-01-18T16:00:00Z" }
    }
  ]
}
```

### 5. Verify Tokens in Supabase

Run in Supabase SQL Editor:

```sql
SELECT 
  user_id, 
  access_token IS NOT NULL as has_access, 
  refresh_token IS NOT NULL as has_refresh, 
  expiry_date,
  created_at
FROM google_tokens 
ORDER BY created_at DESC 
LIMIT 5;
```

## Troubleshooting

### Error: "Missing required environment variables"

**Solution:** Check your `.env.local` file and ensure all required variables are set. Restart your Next.js dev server after adding variables.

### Error: "Failed to save tokens"

**Solution:** 
- Verify the `google_tokens` table exists in Supabase
- Check that RLS policy allows service role access
- Verify `SUPABASE_SERVICE_ROLE_KEY` is correct

### Error: "Token exchange failed"

**Solution:**
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Check that `GOOGLE_REDIRECT_URI` matches exactly what's configured in Google Cloud Console
- Ensure the OAuth consent screen is configured in Google Cloud Console

### Error: "Google Calendar API returned 401"

**Solution:**
- Tokens may have expired - try reconnecting
- Verify the scopes include calendar access
- Check that the Google account has calendar access enabled

### Error: "no-auth" (401)

**Solution:** This is expected if you haven't connected yet. Click "Connect Google Calendar" button to start the OAuth flow.

## Server Logs

Check your Next.js server console for detailed logs:

- `[auth/url]` - OAuth URL generation
- `[auth/callback]` - OAuth callback processing
- `[calendar/events]` - Calendar events fetching
- `[googleTokens]` - Token operations

## Restart Required

After adding environment variables, **restart your Next.js dev server**:

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

## Production Deployment

For production (Vercel, Netlify, etc.):

1. Add all environment variables in your platform's dashboard
2. Ensure `SUPABASE_SERVICE_ROLE_KEY` is set as a secret (not public)
3. Update `GOOGLE_REDIRECT_URI` to your production URL:
   ```
   https://yourdomain.com/api/google/auth/callback
   ```
4. Update the authorized redirect URI in Google Cloud Console

