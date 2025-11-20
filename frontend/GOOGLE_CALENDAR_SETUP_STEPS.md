# Google Calendar Integration - Complete Setup Steps

## Step 1: Generate Encryption Key

Run this command to generate a 64-hex (32-byte) encryption key:

```bash
# macOS / Linux / Windows WSL
openssl rand -hex 32

# Windows PowerShell (alternative)
[System.Convert]::ToHexString((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

**Copy the output** (64 hex characters) - you'll need it in the next step.

## Step 2: Add to `.env.local`

Create or update `frontend/.env.local` with:

```env
# Token Store Encryption Key (from Step 1)
NEXT_TOKEN_STORE_KEY=<paste-64-hex-chars-here>

# Google OAuth Credentials
GOOGLE_CLIENT_ID=195086505188-utd8et3f2c63fn5vgpt238h10c2am8j3.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"
```

**⚠️ Important:** Do NOT commit `.env.local` to version control.

## Step 3: Create `.data` Directory

The token file will be stored in `.data/google_tokens.json.enc`. The directory is created automatically, but you can create it manually:

```bash
# macOS / Linux / Windows WSL
mkdir -p frontend/.data
chmod 700 frontend/.data

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path frontend\.data
```

## Step 4: Restart Dev Server

**You must fully restart** so the new environment variables are read:

```bash
# Stop the dev server (Ctrl+C)
# Then restart:
cd frontend
npm run dev
# or
pnpm dev
```

## Step 5: Test Auth URL Endpoint

Test that the OAuth URL generation works:

```bash
curl -s http://localhost:3000/api/google/auth/url | jq .
```

**Expected Response:**
```json
{
  "ok": true,
  "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=..."
}
```

**If you get an error:**
- `{ "ok": false, "error": "config" }` - Check that all Google env vars are set
- Restart the dev server after adding env vars

## Step 6: Complete OAuth Flow

1. **Copy the URL** from the curl output (the `url` field)
2. **Open it in your browser**
3. **Sign in with Google** and grant calendar access
4. **Google will redirect** to `http://localhost:3000/api/google/auth/callback?code=...`
5. **Watch your server terminal** - you should see:
   ```
   [auth/callback] Processing OAuth callback...
   [auth/callback] Exchanging code for tokens...
   [auth/callback] Saving tokens to encrypted store...
   [serverTokenStore] Saving tokens for user: default
   [serverTokenStore] Tokens saved successfully
   [auth/callback] OAuth flow completed successfully
   ```
6. **You'll be redirected** to `/dashboard?success=connected`

## Step 7: Verify Tokens Are Saved

Check that the encrypted token file exists:

```bash
# macOS / Linux / Windows WSL
ls -la frontend/.data
# Should show: google_tokens.json.enc

# Quick Node check
node -e "console.log(require('fs').existsSync('./frontend/.data/google_tokens.json.enc'))"
# Should print: true
```

## Step 8: Check Token Metadata (Optional)

Use the helper script to view token metadata (does NOT show secrets):

```bash
cd frontend
NEXT_TOKEN_STORE_KEY=<your-64hex-key> node scripts/check_tokens.js
```

**Expected Output:**
```
✅ Token file decrypted successfully

📋 Token metadata (no secrets shown):

User ID: default
  ✓ Has access_token: true
  ✓ Has refresh_token: true
  ✓ Token type: Bearer
  ✓ Scope: https://www.googleapis.com/auth/calendar...
  ✓ Expiry: 2024-01-18T15:00:00.000Z
  ✓ Status: ✅ Valid (expires in 55 minutes)
  ✓ Created: 2024-01-18T14:00:00.000Z
  ✓ Updated: 2024-01-18T14:00:00.000Z
```

## Step 9: Test Events Endpoint

After tokens are saved, test fetching events:

```bash
curl -s http://localhost:3000/api/google/calendar/events | jq .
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

**If you get 401:**
- Check server logs for error messages
- Verify token file exists (Step 7)
- Try reconnecting (delete `.data/google_tokens.json.enc` and go through OAuth again)

## Troubleshooting

### Error: "Missing NEXT_TOKEN_STORE_KEY"
- Generate key: `openssl rand -hex 32`
- Add to `.env.local`
- Restart dev server

### Error: "Invalid NEXT_TOKEN_STORE_KEY format"
- Key must be exactly 64 hex characters
- No spaces or extra characters
- Regenerate if needed

### Error: "Permission denied" writing to `.data/`
- Check file system permissions
- Ensure server process can write to project directory
- On Windows, run as administrator if needed

### 401 "no-auth" after connecting
- Check server logs for `[auth/callback]` messages
- Verify token file was created
- Check that `saveGoogleTokens` completed successfully
- Try reconnecting (delete token file and go through OAuth again)

### Token file exists but still 401
- Token may be expired - try reconnecting
- Check token expiry with `scripts/check_tokens.js`
- Verify `NEXT_TOKEN_STORE_KEY` matches the key used to encrypt

## Server Logs to Watch

When testing, watch for these log messages:

- `[auth/url]` - OAuth URL generation
- `[auth/callback]` - OAuth callback processing
- `[serverTokenStore]` - Token file operations
- `[googleTokensServer]` - Token management
- `[calendar/events]` - Calendar API calls

## Next Steps

Once everything works:
1. ✅ CalendarWidget shows "Connect Google Calendar" button
2. ✅ After connecting, events appear automatically
3. ✅ Tokens refresh automatically when near expiry
4. ✅ Events update when you refresh the dashboard

## Production Deployment

⚠️ **Important:** Local file storage does NOT work on serverless platforms. For production:
- Use a database (Supabase, PostgreSQL)
- Use a secrets manager (AWS Secrets Manager, Google Secret Manager)
- See `SERVER_TOKEN_STORE_README.md` for details

