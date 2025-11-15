# Supabase Connection Diagnostics

## Test Results Summary

### 1. Configuration Verification

**SUPABASE_URL:** `https://cdpvvyfisrtwhmfyckbx.supabase.co` ✅  
**Table Name:** `Linkedin Leads` ✅  
**Code Status:** Using `supabase.from(TABLE).select('*')` ✅

### 2. ANON Key Test (Client-Side Simulation)

```bash
curl -i 'https://cdpvvyfisrtwhmfyckbx.supabase.co/rest/v1/Linkedin%20Leads?select=*' \
  -H "apikey: <ANON_KEY>" \
  -H "Authorization: Bearer <ANON_KEY>" \
  -H "Accept: application/json"
```

**Result:**
- **Status:** HTTP 200 OK ✅
- **Response Body:** `[]` (empty array)
- **Conclusion:** Connection works, table exists, but is empty OR RLS is blocking

### 3. SQL Verification Needed

Run in Supabase SQL Editor to verify table has rows:

```sql
SELECT count(*) AS total_rows FROM "Linkedin Leads";
SELECT * FROM "Linkedin Leads" LIMIT 5;
```

**If `total_rows = 0`:**
- Table is empty - insert test data in Supabase Dashboard
- Go to Table Editor → "Linkedin Leads" → Insert row

**If `total_rows > 0` but ANON returns `[]`:**
- RLS (Row Level Security) is blocking anonymous access
- See RLS Policy Fix below

### 4. SERVICE_ROLE Test (Server-Side)

⚠️ **Only run from trusted server environment - never expose SERVICE_ROLE key**

```bash
curl -i 'https://cdpvvyfisrtwhmfyckbx.supabase.co/rest/v1/Linkedin%20Leads?select=*' \
  -H "apikey: <SERVICE_ROLE_KEY>" \
  -H "Authorization: Bearer <SERVICE_ROLE_KEY>" \
  -H "Accept: application/json"
```

**If SERVICE_ROLE returns rows but ANON returns `[]`:**
- RLS is enabled and blocking anonymous access
- Fix: Add RLS policy (see below)

### 5. RLS Policy Fix (If Needed)

If table has rows but ANON key returns empty array, add a SELECT policy:

**Development Only (Permissive):**
```sql
CREATE POLICY "Allow anon selects (dev only)" 
ON "Linkedin Leads" 
FOR SELECT 
USING (true);
```

**Production (Authenticated Users Only):**
```sql
CREATE POLICY "Allow authenticated select" 
ON "Linkedin Leads" 
FOR SELECT 
USING (auth.role() = 'authenticated');
```

### 6. Code Status

✅ **supabase.ts:**
- Uses environment variables with fallbacks
- Table name: `'Linkedin Leads'` (no extra quotes)
- Client configured correctly

✅ **page.tsx:**
- Uses `supabase.from(TABLE).select('*')`
- No manual URL building
- Proper error handling

✅ **API Route Created:**
- `/api/test-leads` - Server-side test endpoint
- Uses SERVICE_ROLE key if available (bypasses RLS)
- Falls back to ANON key if SERVICE_ROLE not set

### 7. Testing the API Route

Test the server-side endpoint:

```bash
# From browser or curl
curl http://localhost:3000/api/test-leads
```

This will show:
- If SERVICE_ROLE key is configured
- Server-side fetch results
- Whether RLS is the issue

### 8. Next Steps

1. **Check if table has data:**
   - Run SQL: `SELECT count(*) FROM "Linkedin Leads";`
   - If 0, add test data in Supabase Dashboard

2. **If table has data but ANON returns `[]`:**
   - Add RLS policy (see step 5)
   - Or use server-side API route with SERVICE_ROLE key

3. **Test the API route:**
   - Visit `http://localhost:3000/api/test-leads`
   - Check console logs for results

4. **Verify client-side fetch:**
   - Open browser console on `/leads` page
   - Look for: "Supabase fetch result" log
   - Check data count

## Quick Diagnostics Checklist

- [ ] SQL COUNT: Run `SELECT count(*) FROM "Linkedin Leads";`
- [ ] ANON curl: Returns `[]` or rows?
- [ ] SERVICE_ROLE curl: Returns `[]` or rows? (if available)
- [ ] API route test: `/api/test-leads` returns data?
- [ ] Browser console: Check "Supabase fetch result" log
- [ ] RLS policy: Added if needed?

## Current Status

**Connection:** ✅ Working  
**Table Access:** ✅ Accessible  
**Data:** ⚠️ Empty array returned (check if table has rows)  
**Code:** ✅ Correctly configured  
**RLS:** ⚠️ Unknown (needs SQL verification)

