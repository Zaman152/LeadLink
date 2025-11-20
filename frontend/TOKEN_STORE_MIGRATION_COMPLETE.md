# ✅ Token Store Migration Complete

## Summary

Google Calendar integration now uses **server-side encrypted file storage** instead of Supabase for token storage.

## Files Created/Updated

### New Files:
1. **`lib/serverTokenStore.ts`** - Encrypted file storage using AES-256-GCM
2. **`lib/googleTokensServer.ts`** - Token management wrapper
3. **`SERVER_TOKEN_STORE_README.md`** - Full documentation
4. **`GOOGLE_CALENDAR_QUICK_START.md`** - Quick setup guide

### Updated Files:
1. **`app/api/google/auth/callback/route.ts`** - Now uses `googleTokensServer`
2. **`app/api/google/calendar/events/route.ts`** - Now uses `googleTokensServer`
3. **`.gitignore`** - Added `.data/` and `*.enc` to ignore encrypted token files

### Unchanged Files:
- **`components/dashboard/CalendarWidget.tsx`** - No changes needed (already compatible)
- **`app/api/google/auth/url/route.ts`** - No changes needed

## Key Features

✅ **AES-256-GCM encryption** - Tokens encrypted at rest  
✅ **Atomic writes** - Prevents corruption during writes  
✅ **Automatic directory creation** - Creates `.data/` folder if needed  
✅ **Secure file permissions** - 0o600 on POSIX systems  
✅ **Error handling** - Clear error messages without exposing secrets  
✅ **Token refresh** - Automatic refresh when near expiry  

## Environment Variables Required

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"
NEXT_TOKEN_STORE_KEY=<64 hex characters>
```

## Next Steps

1. **Generate encryption key:**
   ```bash
   openssl rand -hex 32
   ```

2. **Add to `.env.local`:**
   - Copy the generated key
   - Add as `NEXT_TOKEN_STORE_KEY=...`

3. **Restart dev server:**
   ```bash
   npm run dev
   ```

4. **Test the integration:**
   - Visit dashboard
   - Click "Connect Google Calendar"
   - Complete OAuth flow
   - Verify events appear

## Production Considerations

⚠️ **Important:** Local file storage does NOT work on serverless platforms (Vercel, Netlify, etc.) because:
- Files are stored in ephemeral filesystem
- Files are lost on cold starts
- Multiple instances don't share filesystem

**For production, use:**
- Database (Supabase, PostgreSQL)
- Secrets manager (AWS Secrets Manager, Google Secret Manager)
- Object store with KMS (AWS S3 + KMS)

See `SERVER_TOKEN_STORE_README.md` for migration instructions.

## Testing Checklist

- [ ] Generate `NEXT_TOKEN_STORE_KEY` and add to `.env.local`
- [ ] Restart dev server
- [ ] Test `/api/google/auth/url` returns OAuth URL
- [ ] Complete OAuth flow in browser
- [ ] Verify `.data/google_tokens.json.enc` file created
- [ ] Test `/api/google/calendar/events` returns events
- [ ] Verify CalendarWidget shows events in dashboard

## Security Notes

- ✅ `.data/` directory is gitignored
- ✅ Token file is encrypted with AES-256-GCM
- ✅ Encryption key is never logged or exposed
- ✅ File permissions are restrictive (0o600)
- ⚠️ If credentials were leaked, rotate them in Google Cloud Console

