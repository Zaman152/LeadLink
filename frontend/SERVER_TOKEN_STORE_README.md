# Server-Side Token Store - Google Calendar Integration

## Overview

This implementation uses an **encrypted file-based token store** on the server instead of Supabase. Tokens are encrypted using AES-256-GCM and stored in `.data/google_tokens.json.enc`.

## ⚠️ Production Warning

**Local file storage is NOT durable on serverless platforms** (Vercel, Netlify, AWS Lambda, etc.):

- Files are stored in ephemeral filesystem that may be cleared between deployments or cold starts
- Multiple serverless instances don't share the same filesystem
- Files are lost when containers restart

### Production Recommendations

For production deployments, you should:

1. **Use a persistent database** (Supabase, PostgreSQL, MySQL)
2. **Use a secrets manager** (AWS Secrets Manager, Google Secret Manager, HashiCorp Vault)
3. **Use an object store with KMS** (AWS S3 + KMS, Google Cloud Storage + KMS)

To switch back to Supabase, update the imports in API routes from `googleTokensServer` to `googleTokens` (if you have that implementation).

## Setup Instructions

### 1. Generate Encryption Key

Generate a 32-byte (64 hex characters) encryption key:

```bash
# On Linux/Mac
openssl rand -hex 32

# On Windows (PowerShell)
[System.Convert]::ToHexString((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### 2. Add to `.env.local`

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"

# Token Store Encryption Key (64 hex characters)
NEXT_TOKEN_STORE_KEY=your_64_character_hex_key_here

# Optional: Custom token file path
# SERVER_TOKEN_STORE_PATH=./custom/path/tokens.json.enc
```

### 3. Create `.data` Directory

The token file will be stored in `.data/google_tokens.json.enc`. The directory is created automatically, but ensure your server has write permissions.

### 4. Restart Dev Server

```bash
# Stop server (Ctrl+C)
npm run dev
```

## Key Rotation

If you need to rotate the encryption key:

1. **Generate new key**: `openssl rand -hex 32`
2. **Option A - Re-authenticate**: Update `NEXT_TOKEN_STORE_KEY` in `.env.local`, delete `.data/google_tokens.json.enc`, restart server, and reconnect Google Calendar
3. **Option B - Migrate tokens**: 
   - Decrypt old file with old key
   - Re-encrypt with new key
   - Update `NEXT_TOKEN_STORE_KEY` in `.env.local`

## Security Notes

- **Never commit** `.env.local` or `.data/` directory to version control
- The encryption key (`NEXT_TOKEN_STORE_KEY`) must be kept secret
- Token file has restrictive permissions (0o600) on POSIX systems
- Tokens are encrypted at rest using AES-256-GCM
- If credentials were leaked, rotate them immediately in Google Cloud Console

## File Structure

```
frontend/
├── .data/                          # Created automatically (gitignored)
│   └── google_tokens.json.enc     # Encrypted token store
├── lib/
│   ├── serverTokenStore.ts         # Encrypted file operations
│   └── googleTokensServer.ts       # Token management wrapper
└── app/api/google/
    ├── auth/url/route.ts           # OAuth URL generator
    ├── auth/callback/route.ts      # OAuth callback handler
    └── calendar/events/route.ts    # Calendar events fetcher
```

## Testing

```bash
# 1. Test OAuth URL generation
curl http://localhost:3000/api/google/auth/url

# 2. Test calendar events (before auth - should return 401)
curl http://localhost:3000/api/google/calendar/events

# 3. After OAuth flow, test again (should return events)
curl http://localhost:3000/api/google/calendar/events
```

## Troubleshooting

### Error: "Missing NEXT_TOKEN_STORE_KEY"
- Generate a key: `openssl rand -hex 32`
- Add to `.env.local`
- Restart server

### Error: "Invalid NEXT_TOKEN_STORE_KEY format"
- Key must be exactly 64 hex characters (32 bytes)
- Ensure no spaces or extra characters

### Error: "Permission denied" writing to `.data/`
- Check file system permissions
- Ensure server process can write to project directory

### Tokens lost after deployment
- This is expected on serverless platforms
- Switch to a persistent storage solution for production

