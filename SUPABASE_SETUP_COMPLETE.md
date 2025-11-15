# Supabase Setup Complete ✅

## Files Created/Updated

### 1. ✅ `frontend/lib/supabaseClient.ts` (NEW)
- Shared Supabase client for client-side use
- Uses environment variables with fallbacks
- Exports `supabase`, `TABLE_NAME`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- No secrets hardcoded (uses env vars with fallbacks for dev)

### 2. ✅ `frontend/app/api/test-leads/route.ts` (UPDATED)
- Server-side API route using SERVICE_ROLE key
- Bypasses RLS for testing
- Returns JSON with data array
- Access at: `http://localhost:3000/api/test-leads`

### 3. ✅ `frontend/app/leads-test/page.tsx` (NEW)
- Client-side test component
- Shows raw fetch results
- Displays first 10 rows
- Access at: `http://localhost:3000/leads-test`

### 4. ✅ `frontend/app/leads/page.tsx` (UPDATED)
- Updated to use `supabaseClient.ts`
- Uses `TABLE_NAME` constant
- All queries use `supabase.from(TABLE_NAME).select('*')`

## Environment Variables

Create `frontend/.env.local` with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://cdpvvyfisrtwhmfyckbx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkcHZ2eWZpc3J0d2htZnlja2J4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMTU3NDcsImV4cCI6MjA3ODY5MTc0N30.smKyyuErxvVfoiJinbJ8LQZ2JNJ3zGPV2Adx30FHnxA
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

**Note:** The code has fallbacks, so it will work without env vars for development, but you should set them for production.

## Testing Steps

### Step 1: Test Server-Side API Route

Visit: `http://localhost:3000/api/test-leads`

**Expected:**
- If SERVICE_ROLE_KEY is set: Returns rows (bypasses RLS)
- If SERVICE_ROLE_KEY is missing: Error message in response

**This proves:**
- Table exists and has data
- Server-side connection works
- RLS status (if service role returns rows but client doesn't)

### Step 2: Test Client-Side Fetch

Visit: `http://localhost:3000/leads-test`

**Check browser console for:**
```
🚀 Client: loading leads from supabase-js (anon)
Client fetch result { data: [...], error: null }
✅ Client fetch success, rows: X
```

**Expected:**
- If RLS allows anon: Shows rows
- If RLS blocks anon: Shows empty array `[]`

### Step 3: Test Main Leads Page

Visit: `http://localhost:3000/leads`

**Check browser console for:**
```
✅ Supabase client initialized
📡 Executing Supabase query for table: Linkedin Leads
📦 Supabase fetch result: { data: [...], error: null }
```

## Quick Diagnostics

### If API route returns rows but client returns `[]`:

**Problem:** RLS (Row Level Security) is blocking anonymous access

**Solution:** Add RLS policy in Supabase SQL Editor:

```sql
-- DEV ONLY: allow public SELECT
CREATE POLICY "Allow anon select (dev)" 
ON "Linkedin Leads" 
FOR SELECT 
USING (true);
```

### If both return `[]`:

**Problem:** Table is empty

**Solution:** Insert test data in Supabase Dashboard or run:

```sql
INSERT INTO "Linkedin Leads" (fullName, company, "Email Address", jobTitle)
VALUES ('Test Lead', 'TestCo', 'test@example.com', 'Engineer');
```

### If API route errors:

**Problem:** SERVICE_ROLE_KEY missing or invalid

**Solution:** 
1. Get SERVICE_ROLE_KEY from Supabase Dashboard → Settings → API
2. Add to `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`
3. Restart dev server

## Curl Test Commands

### ANON Test (Client-Side Simulation)
```bash
curl -i 'https://cdpvvyfisrtwhmfyckbx.supabase.co/rest/v1/Linkedin%20Leads?select=*' \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkcHZ2eWZpc3J0d2htZnlja2J4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMTU3NDcsImV4cCI6MjA3ODY5MTc0N30.smKyyuErxvVfoiJinbJ8LQZ2JNJ3zGPV2Adx30FHnxA" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkcHZ2eWZpc3J0d2htZnlja2J4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMTU3NDcsImV4cCI6MjA3ODY5MTc0N30.smKyyuErxvVfoiJinbJ8LQZ2JNJ3zGPV2Adx30FHnxA" \
  -H "Accept: application/json"
```

### SERVICE_ROLE Test (Server-Side Only)
```bash
# ⚠️ Only run from trusted server environment
curl -i 'https://cdpvvyfisrtwhmfyckbx.supabase.co/rest/v1/Linkedin%20Leads?select=*' \
  -H "apikey: <SERVICE_ROLE_KEY>" \
  -H "Authorization: Bearer <SERVICE_ROLE_KEY>" \
  -H "Accept: application/json"
```

## Current Status

✅ **Code Structure:** Complete  
✅ **Client Setup:** Using `supabaseClient.ts`  
✅ **API Route:** Created at `/api/test-leads`  
✅ **Test Page:** Created at `/leads-test`  
✅ **Table Name:** `'Linkedin Leads'` (no extra quotes)  
✅ **Queries:** Using `supabase.from(TABLE_NAME).select('*')`  

## Next Actions

1. **Set environment variables** (optional - fallbacks work for dev)
2. **Test API route:** Visit `/api/test-leads`
3. **Test client fetch:** Visit `/leads-test`
4. **Check RLS:** If needed, add policy (see above)
5. **Add test data:** If table is empty, insert rows

## Files Summary

- `lib/supabaseClient.ts` - Client-side Supabase client
- `lib/supabase.ts` - Type definitions and mapping functions (kept for compatibility)
- `app/api/test-leads/route.ts` - Server-side test endpoint
- `app/leads-test/page.tsx` - Client-side test page
- `app/leads/page.tsx` - Main leads page (updated to use new client)

All code is ready and properly configured! 🚀

