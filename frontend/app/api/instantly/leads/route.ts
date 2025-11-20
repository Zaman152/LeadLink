import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY;

if (!INSTANTLY_API_KEY) {
  console.error('❌ INSTANTLY_API_KEY not configured in environment variables');
}

// Exponential backoff for rate limiting
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const response = await fetch(url, options);
    
    if (response.status === 429) {
      // Rate limited - exponential backoff
      const waitTime = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
      console.warn(`⚠️ Rate limited (429), retrying in ${waitTime}ms (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      continue;
    }
    
    return response;
  }
  
  // Final attempt
  return fetch(url, options);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const campaign_id = searchParams.get('campaign_id');
    const limit = searchParams.get('limit') ?? '50';
    const starting_after = searchParams.get('starting_after');

    if (!INSTANTLY_API_KEY) {
      return NextResponse.json(
        { ok: false, error: 'INSTANTLY_API_KEY not configured' },
        { status: 500 }
      );
    }

    // Try the lead/listleads endpoint first (as per Instantly docs)
    // If that doesn't work, fall back to /api/v2/leads/list
    const endpoint = `${INSTANTLY_API_BASE_URL}/api/v2/lead/listleads`;
    
    // Build request body with filters and pagination
    const body: any = {
      limit: Number(limit),
    };

    if (campaign_id) {
      body.filters = { campaign_id: [campaign_id] };
    }

    if (starting_after) {
      body.starting_after = starting_after;
    }

    console.log('🔄 Fetching leads from Instantly.ai...');
    console.log('📡 Endpoint:', endpoint);
    console.log('📋 Request body:', JSON.stringify(body, null, 2));

    const response = await fetchWithRetry(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    console.log('📡 Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', response.status, errorText);
      
      // Try fallback endpoint if listleads fails
      if (endpoint.includes('listleads')) {
        console.log('🔄 Trying fallback endpoint: /api/v2/leads/list');
        const fallbackEndpoint = `${INSTANTLY_API_BASE_URL}/api/v2/leads/list`;
        const fallbackResponse = await fetchWithRetry(fallbackEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
          },
          body: JSON.stringify(body),
        });

        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          const items = fallbackData.items || fallbackData.data || [];
          const nextCursor = fallbackData.next_starting_after || fallbackData.starting_after || null;
          
          console.log('✅ Leads fetched (fallback):', items.length);
          console.log('📄 Next cursor token:', nextCursor);
          
          return NextResponse.json({
            ok: true,
            endpoint: fallbackEndpoint,
            raw: {
              items,
              data: items,
              next_starting_after: nextCursor,
              starting_after: nextCursor,
            },
          });
        }
      }

      return NextResponse.json(
        { ok: false, error: `API error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Extract items and cursor from response (handle different response formats)
    const items = data.items || data.data || [];
    const nextCursor = data.next_starting_after || data.starting_after || null;

    console.log('✅ Leads fetched:', items.length);
    console.log('📄 Next cursor token:', nextCursor);
    
    if (items.length === 0 && nextCursor) {
      console.log('ℹ️ API returned 0 rows but has a valid cursor token - more data may be available');
    }

    return NextResponse.json({
      ok: true,
      endpoint,
      raw: {
        items,
        data: items,
        next_starting_after: nextCursor,
        starting_after: nextCursor,
      },
    });
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { ok: false, error: String(error) },
      { status: 500 }
    );
  }
}
