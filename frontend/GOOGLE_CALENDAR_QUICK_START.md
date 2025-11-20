# Google Calendar Integration - Quick Start

## Environment Variables

Add to `frontend/.env.local`:

```env
# Google OAuth
GOOGLE_CLIENT_ID=195086505188-utd8et3f2c63fn5vgpt238h10c2am8j3.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"

# Token Store Encryption Key (generate with: openssl rand -hex 32)
NEXT_TOKEN_STORE_KEY=your_64_character_hex_key_here
```

## Generate Encryption Key

```bash
# Linux/Mac
openssl rand -hex 32

# Windows PowerShell
[System.Convert]::ToHexString((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

Copy the output (64 hex characters) and add to `.env.local` as `NEXT_TOKEN_STORE_KEY`.

## Test Commands

```bash
# 1. Test OAuth URL
curl http://localhost:3000/api/google/auth/url

# 2. Test events (should return 401 if not connected)
curl http://localhost:3000/api/google/calendar/events

# 3. After connecting, test again
curl http://localhost:3000/api/google/calendar/events
```

## Restart Server

After adding environment variables:

```bash
# Stop server (Ctrl+C)
npm run dev
```

## ⚠️ Production Warning

This uses local file storage which **does NOT persist on serverless platforms** (Vercel, Netlify, etc.). For production, use a database or secrets manager. See `SERVER_TOKEN_STORE_README.md` for details.

