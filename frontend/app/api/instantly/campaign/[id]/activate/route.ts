import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const campaignId = params.id;
  
  try {
    console.log(`🔄 Activating campaign ${campaignId}...`);
    
    const response = await fetch(
      `${INSTANTLY_API_BASE_URL}/api/v2/campaigns/${campaignId}/activate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    console.log('📡 Response Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', errorText);
      return NextResponse.json(
        { error: 'Failed to activate campaign', details: errorText },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    console.log('✅ Campaign activated');
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { error: 'Failed to activate campaign', details: error.message },
      { status: 500 }
    );
  }
}

