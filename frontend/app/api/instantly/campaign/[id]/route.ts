import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY;

if (!INSTANTLY_API_KEY) {
  console.error('❌ INSTANTLY_API_KEY not configured in environment variables');
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const campaignId = params.id;
  
  if (!INSTANTLY_API_KEY) {
    return NextResponse.json(
      { ok: false, error: 'INSTANTLY_API_KEY not configured' },
      { status: 500 }
    );
  }
  
  try {
    console.log(`🔄 Fetching campaign ${campaignId} from Instantly.ai...`);
    const endpoint = `${INSTANTLY_API_BASE_URL}/api/v2/campaigns/${campaignId}`;
    console.log('📡 Endpoint:', endpoint);
    
    const response = await fetch(endpoint, {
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
    console.log('✅ Campaign fetched successfully');
    console.log('📊 Sequences count:', data.sequences?.length || 0);
    
    return NextResponse.json({
      ok: true,
      endpoint,
      raw: data,
    });
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { ok: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const campaignId = params.id;
  
  if (!INSTANTLY_API_KEY) {
    return NextResponse.json(
      { ok: false, error: 'INSTANTLY_API_KEY not configured' },
      { status: 500 }
    );
  }
  
  try {
    const body = await request.json();
    console.log(`🔄 Updating campaign ${campaignId}...`);
    const endpoint = `${INSTANTLY_API_BASE_URL}/api/v2/campaigns/${campaignId}`;
    console.log('📡 Endpoint:', endpoint);
    
    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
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
    console.log('✅ Campaign updated successfully');
    return NextResponse.json({
      ok: true,
      endpoint,
      raw: data,
    });
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update campaign', details: error.message },
      { status: 500 }
    );
  }
}

