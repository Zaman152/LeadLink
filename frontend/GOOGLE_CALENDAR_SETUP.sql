-- Google Calendar Integration - Supabase Table Setup
-- Run this SQL in your Supabase SQL Editor

-- Drop existing table if it has wrong schema (UUID user_id)
DROP TABLE IF EXISTS google_tokens CASCADE;

-- Create google_tokens table with TEXT user_id (not UUID)
-- expiry_date is stored as BIGINT (milliseconds since epoch)
CREATE TABLE google_tokens (
  user_id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  scope TEXT,
  token_type TEXT DEFAULT 'Bearer',
  expiry_date BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_google_tokens_user_id ON google_tokens(user_id);

-- Enable RLS (Row Level Security)
ALTER TABLE google_tokens ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role access (for server-side operations)
CREATE POLICY "Allow service role full access"
ON google_tokens
FOR ALL
USING (true)
WITH CHECK (true);

-- Optional: Create policy for authenticated users (if you add auth later)
-- CREATE POLICY "Allow users to manage their own tokens"
-- ON google_tokens
-- FOR ALL
-- USING (auth.uid()::text = user_id)
-- WITH CHECK (auth.uid()::text = user_id);

