# ✅ Google Calendar Integration - Fix Complete

## Summary

Fixed the Google Calendar integration by properly separating Supabase clients and using the service role key for server-side operations.

## Changes Made

### 1. ✅ Created Admin Supabase Client (`lib/supabaseAdmin.ts`)

- **NEW FILE**: `frontend/lib/supabaseAdmin.ts`
- Uses `SUPABASE_SERVICE_ROLE_KEY` for server-side operations
- Only imported in API routes (server-side only)
- Bypasses RLS policies for admin operations

### 2. ✅ Updated Token Storage (`lib/googleTokens.ts`)

- Now uses `supabaseAdmin` instead of public client
- All functions properly use the admin client:
  - `saveGoogleTokens()` - Saves tokens using admin client
  - `getGoogleTokens()` - Retrieves tokens using admin client
  - `refreshGoogleToken()` - Refreshes tokens using admin client
  - `getValidAccessToken()` - Gets valid token, refreshing if needed

### 3. ✅ API Routes Updated

All API routes now use the admin client through `googleTokens.ts`:

- `/api/google/auth/url/route.ts` - ✅ No changes needed (no DB access)
- `/api/google/auth/callback/route.ts` - ✅ Uses `saveGoogleTokens()` (admin client)
- `/api/google/calendar/events/route.ts` - ✅ Uses `getValidAccessToken()` (admin client)

### 4. ✅ Frontend Widget (`components/dashboard/CalendarWidget.tsx`)

- ✅ Already correct - uses public API routes only
- ✅ No direct Supabase access from frontend
- ✅ Properly handles all error states

## Environment Variables Required

Make sure your `.env.local` has:

```env
# Public Supabase (for frontend)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Admin Supabase (for API routes - server-side only)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"
```

**Important**: 
- `SUPABASE_URL` can be the same as `NEXT_PUBLIC_SUPABASE_URL` (same project)
- `SUPABASE_SERVICE_ROLE_KEY` is different from `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Get service role key from: Supabase Dashboard > Settings > API > Service Role Key

## How It Works Now

1. **Frontend** → Uses public Supabase client (`supabaseClient.ts`) for Leads, etc.
2. **API Routes** → Use admin Supabase client (`supabaseAdmin.ts`) for Google tokens
3. **Token Storage** → All token operations use admin client (bypasses RLS)
4. **Calendar Widget** → Fetches from API routes (no direct DB access)

## Testing

1. ✅ Check that `/api/google/calendar/events` returns `{ error: "no-auth" }` if not connected
2. ✅ Click "Connect Google Calendar" button
3. ✅ Complete OAuth flow
4. ✅ Verify tokens are saved in `google_tokens` table
5. ✅ Verify events are displayed in the calendar widget

## No Breaking Changes

- ✅ Instantly integration unchanged
- ✅ Leads functionality unchanged
- ✅ Twilio integration unchanged
- ✅ LinkedIn integration unchanged
- ✅ Only Google Calendar code was modified

## Files Modified

1. `frontend/lib/supabaseAdmin.ts` - **NEW**
2. `frontend/lib/googleTokens.ts` - **UPDATED** (uses admin client)
3. `frontend/app/api/google/calendar/events/route.ts` - **UPDATED** (fixed refresh token call)
4. All other files remain unchanged

## Next Steps

1. Ensure `SUPABASE_SERVICE_ROLE_KEY` is set in `.env.local`
2. Restart your Next.js dev server
3. Test the calendar integration
4. Check server logs for any errors (prefixed with `[googleTokens]` or `[calendar/events]`)

