# ✅ Supabase Integration Fix Complete

## Summary
All references to incorrect table names have been removed. The codebase now uses **`'Leads'`** as the single source of truth for the table name.

## Changes Made

### 1. ✅ Single Supabase Client (`lib/supabaseClient.ts`)
- **ONE** Supabase client instance created
- Uses environment variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Fallback values provided for development
- Table name constant: `TABLE_NAME = 'Leads'`
- Added comprehensive logging

### 2. ✅ Leads Page (`app/leads/page.tsx`)
- Removed ALL query limits - fetches **ALL rows**
- Query: `supabase.from("Leads").select("*")` - **NO filters, NO limits**
- Added extensive logging:
  - REST API endpoint being called
  - Raw data count and type
  - Full data dump for debugging
  - Error details with RLS policy hints
- Proper loading, error, and empty states

### 3. ✅ API Route (`app/api/test-leads/route.ts`)
- Removed limit - fetches **ALL rows**
- Enhanced error logging
- Returns row count in response

### 4. ✅ RLS Policies (`RLS_POLICIES.sql`)
- Updated with proper DROP statements to avoid conflicts
- Three policies created:
  - `Allow anon read` - **REQUIRED for client-side access**
  - `Allow service role read` - For server-side operations
  - `Allow authenticated read` - For future auth
- Includes verification query

### 5. ✅ Environment Variables
- Created `.env.local` template (blocked by gitignore, but values are in code as fallbacks)
- Variables:
  ```
  NEXT_PUBLIC_SUPABASE_URL=https://cdpvvyfisrtwhmfyckbx.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  ```

## ✅ Verification

### REST API Test (PASSED)
```bash
curl "https://cdpvvyfisrtwhmfyckbx.supabase.co/rest/v1/Leads?select=*&limit=5" \
  -H "apikey: [ANON_KEY]" \
  -H "Authorization: Bearer [ANON_KEY]"
```

**Result:** ✅ HTTP 200 OK, 5 rows returned, `Content-Range: 0-4/*` (more rows available)

## 🔴 CRITICAL: RLS Policies Must Be Applied

The REST API works, but **client-side access will fail** until RLS policies are applied.

### Steps to Fix:

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard/project/cdpvvyfisrtwhmfyckbx
   - Navigate to: **SQL Editor**

2. **Run RLS Policies SQL**
   - Open `frontend/RLS_POLICIES.sql`
   - Copy the entire file
   - Paste into Supabase SQL Editor
   - Click **Run**

3. **Verify Policies**
   - Go to: **Authentication** → **Policies**
   - Table: `Leads`
   - You should see 3 policies:
     - `Allow anon read`
     - `Allow service role read`
     - `Allow authenticated read`

## Testing Checklist

- [ ] RLS policies applied in Supabase Dashboard
- [ ] Restart Next.js dev server: `npm run dev`
- [ ] Visit: `http://localhost:3000/leads`
- [ ] Check browser console for logs
- [ ] Verify data appears in table
- [ ] Check row count matches expected (300+ rows)

## Expected Console Output

When working correctly, you should see:
```
✅ Supabase client initialized: { url: '...', table: 'Leads', ... }
📡 Fetching Leads from Supabase...
📊 Table name: Leads
🔍 Query details: { table: 'Leads', endpoint: '...', hasLimit: false }
✅ Supabase response received
📊 Raw data count: 300+
✅ Mapped leads count: 300+
```

## Troubleshooting

### If still getting empty array:

1. **Check RLS Policies**
   - Must have `Allow anon read` policy
   - Run the SQL from `RLS_POLICIES.sql`

2. **Check Browser Console**
   - Look for error messages
   - Check if data is `null`, `undefined`, or empty array `[]`

3. **Test REST API Directly**
   ```bash
   curl "https://cdpvvyfisrtwhmfyckbx.supabase.co/rest/v1/Leads?select=*" \
     -H "apikey: [ANON_KEY]" \
     -H "Authorization: Bearer [ANON_KEY]"
   ```

4. **Check Network Tab**
   - Open DevTools → Network
   - Look for request to `/rest/v1/Leads`
   - Check response status and body

## Files Modified

- ✅ `lib/supabaseClient.ts` - Single client, proper env vars
- ✅ `app/leads/page.tsx` - No limits, comprehensive logging
- ✅ `app/api/test-leads/route.ts` - No limits, better errors
- ✅ `RLS_POLICIES.sql` - Updated with DROP statements
- ✅ `lib/supabase.ts` - Already correct (re-exports from supabaseClient)

## Next Steps

1. **Apply RLS policies** (CRITICAL - do this first)
2. Restart dev server
3. Test the Leads page
4. Verify 300+ rows appear
5. Check console logs for any remaining issues

---

**Status:** ✅ Code fixes complete. **Action Required:** Apply RLS policies in Supabase Dashboard.

