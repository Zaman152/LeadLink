// lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';

// Use environment variables - REQUIRED for production
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cdpvvyfisrtwhmfyckbx.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkcHZ2eWZpc3J0d2htZnlja2J4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMTU3NDcsImV4cCI6MjA3ODY5MTc0N30.smKyyuErxvVfoiJinbJ8LQZ2JNJ3zGPV2Adx30FHnxA";

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn('⚠️ NEXT_PUBLIC_SUPABASE_URL not set, using fallback');
}

if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.warn('⚠️ NEXT_PUBLIC_SUPABASE_ANON_KEY not set, using fallback');
}

// Create SINGLE Supabase client instance
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false
  },
  db: {
    schema: 'public'
  }
});

// Table name constant - SINGLE SOURCE OF TRUTH
export const TABLE_NAME = 'Leads';

// Log client initialization (only in browser)
if (typeof window !== 'undefined') {
  console.log('✅ Supabase client initialized:', {
    url: supabaseUrl,
    table: TABLE_NAME,
    usingEnvVars: {
      url: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      key: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    },
    restEndpoint: `${supabaseUrl}/rest/v1/${encodeURIComponent(TABLE_NAME)}?select=*`
  });
}

