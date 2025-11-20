# Google Calendar Integration - Complete Implementation

This document provides a complete overview of the Google Calendar integration implementation using `googleapis` OAuth2Client and MongoDB token storage.

## Files Created/Modified

### New Files Created:

1. **`lib/mongodb.ts`** - MongoDB connection helper
   - Handles MongoDB client connection with proper singleton pattern
   - Supports both development (global caching) and production modes
   - Exports `getDatabase()` helper function

2. **`lib/googleTokensMongo.ts`** - Google OAuth token management with MongoDB
   - `saveGoogleTokens()` - Save tokens to MongoDB
   - `getGoogleTokens()` - Retrieve tokens from MongoDB
   - `deleteGoogleTokens()` - Delete tokens from MongoDB
   - `refreshGoogleToken()` - Refresh access token using refresh token
   - `getValidAccessToken()` - Get valid token, auto-refresh if needed

3. **`GOOGLE_CALENDAR_SETUP.md`** - Setup guide for developers

### Modified Files:

1. **`app/api/google/auth/url/route.ts`** - OAuth URL generation
   - Now uses `googleapis` OAuth2Client
   - Properly handles redirect URI configuration
   - Better error messages for missing env vars

2. **`app/api/google/auth/callback/route.ts`** - OAuth callback handler
   - Uses `googleapis` OAuth2Client for token exchange
   - Saves tokens to MongoDB instead of encrypted file
   - Improved error handling for redirect_uri_mismatch

3. **`app/api/google/calendar/events/route.ts`** - Calendar events fetcher
   - Uses `googleapis` calendar API client
   - Automatically refreshes tokens if expired
   - Proper error handling for 401 errors

4. **`components/dashboard/CalendarWidget.tsx`** - Frontend widget
   - Updated error messages for MongoDB/Google config issues
   - Better user feedback for redirect_uri_mismatch errors

5. **`package.json`** - Added dependencies
   - `googleapis` - Official Google APIs client library
   - `mongodb` - MongoDB Node.js driver

## Key Features

### 1. OAuth 2.0 Flow with googleapis
- Uses official `googleapis` library for OAuth
- Properly configured with `access_type=offline` and `prompt=consent` to ensure refresh tokens
- Handles redirect URI matching correctly

### 2. MongoDB Token Persistence
- Tokens stored in MongoDB `google_tokens` collection
- Persists across server restarts
- Automatic token refresh when expired
- Supports multiple users (via `userId` field)

### 3. Automatic Token Refresh
- Checks token expiry before API calls
- Automatically refreshes using refresh token
- Updates stored tokens in MongoDB
- Handles refresh failures gracefully

### 4. Error Handling
- Clear error messages for configuration issues
- Specific handling for `redirect_uri_mismatch` errors
- User-friendly error messages in frontend
- Comprehensive server-side logging

## Environment Variables Required

```env
# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES=https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events

# MongoDB
MONGODB_URI=mongodb://localhost:27017/leadlink
MONGODB_DB_NAME=leadlink  # Optional, defaults to 'leadlink'
```

## Database Schema

The `google_tokens` collection in MongoDB stores documents with this structure:

```typescript
{
  userId: string;              // Default: "default"
  access_token: string;        // Current access token
  refresh_token: string | null; // Refresh token (null if not available)
  expiry_date: number;         // Expiry timestamp in milliseconds
  scope: string | null;        // OAuth scopes granted
  token_type: string;          // Usually "Bearer"
  created_at: Date;            // When tokens were first created
  updated_at: Date;           // Last update timestamp
}
```

## API Routes

### GET `/api/google/auth/url`
- Generates Google OAuth consent URL
- Returns: `{ ok: true, url: "https://accounts.google.com/..." }`

### GET `/api/google/auth/callback?code=...`
- Handles OAuth callback from Google
- Exchanges authorization code for tokens
- Saves tokens to MongoDB
- Redirects to `/dashboard?success=connected`

### GET `/api/google/calendar/events`
- Fetches upcoming calendar events
- Automatically refreshes tokens if needed
- Returns: `{ ok: true, items: [...] }` or `{ ok: false, error: "no-auth" }`

## Testing

1. **Test OAuth URL:**
   ```bash
   curl http://localhost:3000/api/google/auth/url
   ```

2. **Connect Calendar:**
   - Visit dashboard
   - Click "Connect Google Calendar"
   - Complete OAuth flow

3. **Test Events:**
   ```bash
   curl http://localhost:3000/api/google/calendar/events
   ```

## Production Considerations

1. **Update Redirect URI:**
   - Set `GOOGLE_REDIRECT_URI` to production URL
   - Add production redirect URI in Google Cloud Console

2. **MongoDB:**
   - Use MongoDB Atlas or managed MongoDB service
   - Ensure connection string is secure
   - Set up proper database backups

3. **Environment Variables:**
   - Never commit `.env.local` to version control
   - Use secure environment variable management in production
   - Rotate credentials periodically

4. **Error Monitoring:**
   - Monitor for 401 errors (token refresh failures)
   - Log OAuth errors for debugging
   - Set up alerts for authentication failures

## Migration from Previous Implementation

If you were using the encrypted file store (`serverTokenStore`), you can:

1. **Option A: Fresh Start**
   - Users will need to reconnect their Google Calendar
   - Old tokens will be ignored

2. **Option B: Migrate Tokens**
   - Export tokens from old encrypted file
   - Import into MongoDB using `saveGoogleTokens()`

## Troubleshooting

### Common Issues:

1. **`redirect_uri_mismatch`**
   - Ensure `GOOGLE_REDIRECT_URI` matches Google Cloud Console exactly
   - Check for trailing slashes, http vs https

2. **`401 Unauthorized`**
   - Tokens may be expired
   - System should auto-refresh, but if it fails, reconnect

3. **`Missing MONGODB_URI`**
   - Add MongoDB connection string to `.env.local`
   - Ensure MongoDB is running/accessible

4. **No events showing**
   - Check if user has events in their calendar
   - Verify OAuth scopes include calendar read access

## Security Best Practices

1. ✅ Never log tokens or secrets
2. ✅ Use environment variables for all sensitive data
3. ✅ Keep MongoDB connection string secure
4. ✅ Use HTTPS in production
5. ✅ Regularly rotate OAuth credentials
6. ✅ Implement proper error handling (no token leakage)


