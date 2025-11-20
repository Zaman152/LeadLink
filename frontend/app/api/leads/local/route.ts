import { NextRequest, NextResponse } from 'next/server';
import { supabase, TABLE_NAME } from '@/lib/supabaseClient';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '1000');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    console.log('🔄 Fetching local leads from Supabase...');
    
    const { data, error, count } = await supabase
      .from(TABLE_NAME)
      .select('*', { count: 'exact' })
      .range(offset, offset + limit - 1);
    
    if (error) {
      console.error('❌ Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch leads', details: error.message },
        { status: 500 }
      );
    }
    
    // Filter out completely empty rows
    const validLeads = (data || []).filter((lead: any) => {
      return Object.values(lead).some(
        (value) => value !== null && value !== undefined && value !== ''
      );
    });
    
    console.log(`✅ Fetched ${validLeads.length} leads (total: ${count || 0})`);
    
    return NextResponse.json({
      items: validLeads,
      total: count || 0,
      limit,
      offset,
    });
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads', details: error.message },
      { status: 500 }
    );
  }
}

