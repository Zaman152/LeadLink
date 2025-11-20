-- Migration Script: Fix user_id from UUID to TEXT
-- Run this if you already have a google_tokens table with UUID user_id

-- Step 1: Drop the existing table (WARNING: This will delete all tokens!)
-- Uncomment the line below if you want to reset the table
-- DROP TABLE IF EXISTS google_tokens CASCADE;

-- Step 2: Alternative - Migrate existing data (if you have tokens you want to keep)
-- First, create a backup table
CREATE TABLE IF NOT EXISTS google_tokens_backup AS 
SELECT * FROM google_tokens;

-- Step 3: Drop the old table
DROP TABLE IF EXISTS google_tokens CASCADE;

-- Step 4: Create new table with TEXT user_id
CREATE TABLE google_tokens (
  user_id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  scope TEXT NOT NULL,
  token_type TEXT DEFAULT 'Bearer',
  expiry_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 5: If you had data in backup, migrate it (convert UUID to 'default')
-- Uncomment and modify if needed:
-- INSERT INTO google_tokens (user_id, access_token, refresh_token, scope, token_type, expiry_date, created_at, updated_at)
-- SELECT 
--   'default' as user_id,  -- Convert UUID to 'default'
--   access_token,
--   refresh_token,
--   scope,
--   token_type,
--   expiry_date,
--   created_at,
--   updated_at
-- FROM google_tokens_backup;

-- Step 6: Recreate index
CREATE INDEX IF NOT EXISTS idx_google_tokens_user_id ON google_tokens(user_id);

-- Step 7: Re-enable RLS
ALTER TABLE google_tokens ENABLE ROW LEVEL SECURITY;

-- Step 8: Recreate RLS policy
DROP POLICY IF EXISTS "Allow service role full access" ON google_tokens;
CREATE POLICY "Allow service role full access"
ON google_tokens
FOR ALL
USING (true)
WITH CHECK (true);

-- Step 9: Clean up backup table (optional)
-- DROP TABLE IF EXISTS google_tokens_backup;

