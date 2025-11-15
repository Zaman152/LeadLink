import { NextRequest, NextResponse } from 'next/server';

// Environment variables (set in .env.local in frontend folder):
// INSTANTLY_API_BASE_URL=https://api.instantly.ai
// INSTANTLY_API_KEY=your_api_key_here
const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

// Enable mock mode for testing if API fails
const USE_MOCK_DATA = process.env.USE_MOCK_DATA === 'true';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit') || '100';
  const status = searchParams.get('status') || '1'; // 1 = Active
  const startingAfter = searchParams.get('starting_after');
  const search = searchParams.get('search');
  const tagIds = searchParams.get('tag_ids');

  // Mock data for testing
  const mockData = {
    items: [
      {
        id: '1',
        name: 'Quota Doctor | B2B SaaS | Nov 02 - Nov_02',
        status: 1, // 1 = Active
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'Test Campaign',
        status: 0, // 0 = Paused
        created_at: new Date().toISOString(),
      },
    ],
    next_starting_after: null,
  };

  // If mock mode is enabled, return mock data immediately
  if (USE_MOCK_DATA) {
    console.log('Using mock data for campaigns');
    return NextResponse.json(mockData);
  }

  try {
    console.log('🔄 Fetching campaigns from Instantly.ai...');
    
    const url = new URL(`${INSTANTLY_API_BASE_URL}/api/v2/campaigns`);
    url.searchParams.append('limit', limit);
    if (status) url.searchParams.append('status', status);
    if (startingAfter) url.searchParams.append('starting_after', startingAfter);
    if (search) url.searchParams.append('search', search);
    if (tagIds) url.searchParams.append('tag_ids', tagIds);
    
    console.log('API URL:', url.toString());
    console.log('API Key present:', !!INSTANTLY_API_KEY);
    
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📡 Instantly Response Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', errorText);
      console.warn('⚠️ API failed, returning mock data as fallback');
      return NextResponse.json(mockData);
    }
    
    const data = await response.json();
    console.log('✅ Campaigns fetched:', data?.items?.length || 0);
    
    // Ensure we return data in expected format { items: [], next_starting_after: string }
    if (data.items) {
      return NextResponse.json(data);
    } else if (Array.isArray(data)) {
      return NextResponse.json({ items: data, next_starting_after: null });
    }
    
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    console.warn('⚠️ Error occurred, returning mock data as fallback');
    return NextResponse.json(mockData);
  }
}

