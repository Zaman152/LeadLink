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
      const waitTime = Math.pow(2, attempt) * 1000;
      console.warn(`⚠️ Rate limited (429), retrying in ${waitTime}ms (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      continue;
    }
    
    return response;
  }
  
  return fetch(url, options);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parent_campaign = searchParams.get('parent_campaign');
    const limit = searchParams.get('limit') ?? '50';
    const starting_after = searchParams.get('starting_after');

    if (!INSTANTLY_API_KEY) {
      return NextResponse.json(
        { ok: false, error: 'INSTANTLY_API_KEY not configured' },
        { status: 500 }
      );
    }

    if (!parent_campaign) {
      return NextResponse.json(
        { ok: false, error: 'parent_campaign query parameter is required' },
        { status: 400 }
      );
    }

    const url = new URL(`${INSTANTLY_API_BASE_URL}/api/v2/subsequences`);
    url.searchParams.set('parent_campaign', parent_campaign);
    url.searchParams.set('limit', limit);
    if (starting_after) {
      url.searchParams.set('starting_after', starting_after);
    }

    console.log('🔄 Fetching subsequences from Instantly.ai...');
    console.log('📡 Endpoint:', url.toString());

    const response = await fetchWithRetry(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', response.status, errorText);
      return NextResponse.json(
        { ok: false, error: `API error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Handle different response formats
    const items = data.items || (Array.isArray(data) ? data : []);
    const nextCursor = data.next_starting_after || null;

    console.log('✅ Subsequences fetched:', items.length);
    console.log('📄 Next cursor token:', nextCursor);

    return NextResponse.json({
      ok: true,
      endpoint: url.toString(),
      raw: {
        items,
        next_starting_after: nextCursor,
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
