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
    const limit = searchParams.get('limit') ?? '50';
    const starting_after = searchParams.get('starting_after');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const tag_ids = searchParams.get('tag_ids');

    if (!INSTANTLY_API_KEY) {
      return NextResponse.json(
        { ok: false, error: 'INSTANTLY_API_KEY not configured' },
        { status: 500 }
      );
    }

    const url = new URL(`${INSTANTLY_API_BASE_URL}/api/v2/campaigns`);
    url.searchParams.append('limit', limit);
    if (starting_after) url.searchParams.append('starting_after', starting_after);
    if (status) url.searchParams.append('status', status);
    if (search) url.searchParams.append('search', search);
    if (tag_ids) url.searchParams.append('tag_ids', tag_ids);

    console.log('🔄 Fetching campaigns from Instantly.ai...');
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

    console.log('✅ Campaigns fetched:', items.length);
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('🔄 Creating campaign in Instantly.ai...', body);

    if (!INSTANTLY_API_KEY) {
      return NextResponse.json(
        { ok: false, error: 'INSTANTLY_API_KEY not configured' },
        { status: 500 }
      );
    }

    const campaignData: any = {
      name: body.name,
    };

    if (body.sequences && Array.isArray(body.sequences)) {
      campaignData.sequences = body.sequences.map((seq: any) => ({
        subject: seq.subject,
        body: seq.body,
        wait_days: seq.wait_days || 0,
      }));
    }

    if (body.schedule) {
      campaignData.campaign_schedule = body.schedule;
    }

    if (body.settings) {
      campaignData.settings = body.settings;
    }

    const endpoint = `${INSTANTLY_API_BASE_URL}/api/v2/campaigns`;
    console.log('📡 Endpoint:', endpoint);

    const response = await fetchWithRetry(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(campaignData),
    });

    console.log('📡 Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', errorText);
      return NextResponse.json(
        { ok: false, error: 'Failed to create campaign', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ Campaign created:', data);

    return NextResponse.json({ ok: true, raw: data }, { status: 201 });
  } catch (error: any) {
    console.error('❌ Fatal error creating campaign:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create campaign', details: error.message },
      { status: 500 }
    );
  }
}
