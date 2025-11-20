# Google Calendar Integration - Troubleshooting

## Common Issues

### 500 Internal Server Error

If you're getting a 500 error when accessing `/api/google/calendar/events`, check the following:

#### 1. Database Table Missing

**Symptom:** Error message mentions "Database setup required" or "google_tokens table does not exist"

**Solution:**
1. Open your Supabase Dashboard
2. Go to SQL Editor
3. Run the SQL script from `GOOGLE_CALENDAR_SETUP.sql`
4. Verify the table was created by checking the Table Editor

#### 2. Check Server Logs

Look at your Next.js server console for error messages. They will be prefixed with:
- `[googleTokens]` - Token storage/retrieval issues
- `[calendar/events]` - Calendar API issues
- `[oauth/callback]` - OAuth flow issues

#### 3. Environment Variables

Make sure these are set in your `.env.local` file:

```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES="https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events"

# Supabase (if not already set)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

#### 4. Supabase RLS Policies

If you're using Row Level Security, make sure the policy allows service role access:

```sql
CREATE POLICY "Allow service role full access"
ON google_tokens
FOR ALL
USING (true)
WITH CHECK (true);
```

#### 5. Common Error Codes

- **PGRST116**: No rows found (user not authenticated) - This is normal if you haven't connected yet
- **PGRST202**: Table does not exist - Run the SQL setup script
- **401 Unauthorized**: Token expired or invalid - Try reconnecting

### Testing the Setup

1. **Check if table exists:**
   ```sql
   SELECT * FROM google_tokens LIMIT 1;
   ```

2. **Check server logs:**
   - Look for `[googleTokens]` and `[calendar/events]` messages
   - Check for any error stack traces

3. **Test OAuth flow:**
   - Click "Connect Google Calendar" button
   - Complete OAuth flow
   - Check if tokens are saved in `google_tokens` table

4. **Verify tokens:**
   ```sql
   SELECT user_id, 
          LENGTH(access_token) as token_length,
          expiry_date,
          created_at
   FROM google_tokens;
   ```

### Still Having Issues?

1. Check the browser console for client-side errors
2. Check the Next.js server console for server-side errors
3. Verify all environment variables are set correctly
4. Make sure the `google_tokens` table exists and has the correct schema
5. Check Supabase logs in the Dashboard

