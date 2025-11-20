import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function GET(req: NextRequest) {
  try {
    // Early validation of required environment variables
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error('[leads/search] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
      return NextResponse.json({
        ok: false,
        items: [],
        total: 0,
        page: 1,
        limit: 0,
        error: 'configuration_error',
        details: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env variables'
      }, { status: 500 });
    }

    // Create Supabase admin client with service role key
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const url = new URL(req.url);
    const q = (url.searchParams.get('q') ?? '').trim();
    const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') ?? '20', 10)));
    const offset = (page - 1) * limit;

    // Build query - always filter by phone number (not null and not empty)
    // Use single quotes for column name with space (matching LeadsTable pattern)
    let builder = supabaseAdmin
      .from('Leads')
      .select('*', { count: 'exact' })
      .not('Phone Number', 'is', null)
      .neq('Phone Number', '');

    // Add search filter if query provided
    if (q) {
      // Escape special characters for Postgres LIKE (%, _, \)
      const escapedQ = q.replace(/[%_\\]/g, '\\$&');
      const like = `%${escapedQ}%`;
      
      // Build OR query - simpler approach: search full query across all fields
      // Supabase PostgREST format: field1.ilike.pattern,field2.ilike.pattern,...
      const orQuery = `fullName.ilike.${like},firstName.ilike.${like},lastName.ilike.${like},company.ilike.${like},"Phone Number".ilike.${like}`;
      
      console.log(`[leads/search] Search query: "${q}"`);
      console.log(`[leads/search] OR query pattern: ${orQuery.substring(0, 150)}...`);
      
      try {
        builder = builder.or(orQuery);
      } catch (orError: any) {
        console.error('[leads/search] Error building OR query:', orError);
        // Fallback: try individual field searches
        builder = builder.or(`fullName.ilike.${like},firstName.ilike.${like},lastName.ilike.${like}`);
      }
    }

    // Apply pagination and execute query
    console.log(`[leads/search] Executing query: offset=${offset}, limit=${limit}`);
    const { data, error, count } = await builder.range(offset, offset + limit - 1);

    if (error) {
      console.error('[leads/search] supabase error:', error);
      console.error('[leads/search] Error code:', error.code);
      console.error('[leads/search] Error message:', error.message);
      console.error('[leads/search] Error details:', error.details);
      console.error('[leads/search] Error hint:', error.hint);
      return NextResponse.json({
        ok: false,
        items: [],
        total: 0,
        page,
        limit,
        error: 'database_error',
        details: error.message || String(error)
      }, { status: 500 });
    }

    const items = data ?? [];
    const total = typeof count === 'number' ? count : items.length;
    console.log(`[leads/search] q=${q} page=${page} limit=${limit} returned=${items.length} total=${total}`);
    
    // Debug: log sample items if available
    if (items.length > 0) {
      const sample = items[0];
      console.log(`[leads/search] Sample item:`, {
        fullName: sample.fullName,
        firstName: sample.firstName,
        lastName: sample.lastName,
        company: sample.company,
        phone: sample["Phone Number"]
      });
    } else if (q) {
      console.log(`[leads/search] No results for query "${q}". Running diagnostic checks...`);
      
      // Check 1: Count total leads with phone numbers
      const { count: totalWithPhone } = await supabaseAdmin
        .from('Leads')
        .select('*', { count: 'exact', head: true })
        .not('Phone Number', 'is', null)
        .neq('Phone Number', '');
      console.log(`[leads/search] Total leads with phone numbers: ${totalWithPhone || 0}`);
      
      // Check 2: Try a simple search without phone filter to see if data exists
      const { data: testData, error: testError } = await supabaseAdmin
        .from('Leads')
        .select('fullName, firstName, lastName, "Phone Number"')
        .or(`fullName.ilike.%${q}%,firstName.ilike.%${q}%,lastName.ilike.%${q}%`)
        .limit(5);
      
      if (testError) {
        console.error('[leads/search] Test query error:', testError);
      } else {
        console.log(`[leads/search] Test query (without phone filter) found ${testData?.length || 0} results`);
        if (testData && testData.length > 0) {
          console.log('[leads/search] Sample test results:', testData.map((r: any) => ({
            fullName: r.fullName,
            firstName: r.firstName,
            lastName: r.lastName,
            hasPhone: !!r["Phone Number"]
          })));
        }
      }
    }

    return NextResponse.json({ ok: true, items, total, page, limit });
  } catch (err: any) {
    console.error('[leads/search] unexpected error:', String(err));
    return NextResponse.json({
      ok: false,
      items: [],
      total: 0,
      page: 1,
      limit: 0,
      error: 'server_error',
      details: String(err)
    }, { status: 500 });
  }
}

