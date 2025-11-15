// app/api/test-leads/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://cdpvvyfisrtwhmfyckbx.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkcHZ2eWZpc3J0d2htZnlja2J4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMTU3NDcsImV4cCI6MjA3ODY5MTc0N30.smKyyuErxvVfoiJinbJ8LQZ2JNJ3zGPV2Adx30FHnxA';

// Use service role key if available, otherwise fall back to anon key
const supabaseKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

const supabaseAdmin = createClient(SUPABASE_URL, supabaseKey, {
  auth: { persistSession: false },
});

export async function GET() {
  try {
    // Fetch ALL rows - NO LIMIT
    const { data, error } = await supabaseAdmin
      .from('Leads')
      .select('*');

    if (error) {
      console.error('❌ Supabase admin error:', error);
      return NextResponse.json({ 
        error: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      }, { status: 500 });
    }

    console.log(`✅ Server-side fetch: ${data?.length || 0} rows from Leads table`);
    
    return NextResponse.json({ 
      data,
      count: data?.length || 0,
      message: `Successfully fetched ${data?.length || 0} rows`
    });
  } catch (err: any) {
    console.error('Unexpected server error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

