-- Row Level Security (RLS) Policies for the Leads table
-- Run these SQL commands in your Supabase SQL Editor to allow data access
-- IMPORTANT: Copy and paste this entire file into Supabase SQL Editor and run it

-- First, enable RLS on the table (if not already enabled)
ALTER TABLE public."Leads" ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow anon read" ON public."Leads";
DROP POLICY IF EXISTS "Allow service role read" ON public."Leads";
DROP POLICY IF EXISTS "Allow authenticated read" ON public."Leads";

-- Policy 1: Allow anonymous users to read all leads (REQUIRED for client-side access)
CREATE POLICY "Allow anon read"
ON public."Leads"
FOR SELECT
TO anon
USING (true);

-- Policy 2: Allow service role to read all leads (for server-side operations)
CREATE POLICY "Allow service role read"
ON public."Leads"
FOR SELECT
TO service_role
USING (true);

-- Policy 3: Allow authenticated users to read all leads (optional, if you add auth later)
CREATE POLICY "Allow authenticated read"
ON public."Leads"
FOR SELECT
TO authenticated
USING (true);

-- Verify policies were created
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'Leads';

