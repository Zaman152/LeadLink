import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filters, limit = 100, starting_after } = body;
    
    console.log('🔄 Fetching leads from Instantly.ai...');
    console.log('Filters:', JSON.stringify(filters));
    
    const requestBody = {
      filters: filters || {},
      limit: limit,
      ...(starting_after && { starting_after }),
    };
    
    const response = await fetch(
      `${INSTANTLY_API_BASE_URL}/api/v2/leads/list`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );
    
    console.log('📡 Response Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', errorText);
      
      // Return mock data as fallback
      const mockData = {
        items: [],
        next_starting_after: null,
      };
      console.warn('⚠️ API failed, returning mock data as fallback');
      return NextResponse.json(mockData);
    }
    
    const data = await response.json();
    console.log('✅ Leads fetched:', data?.items?.length || 0);
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    
    // Return mock data as fallback
    const mockData = {
      items: [],
      next_starting_after: null,
    };
    return NextResponse.json(mockData);
  }
}

