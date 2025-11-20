import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lead_ids, target_campaign_id, target_list_id } = body;
    
    console.log('🔄 Moving leads...', { leadCount: lead_ids?.length || 0, target_campaign_id, target_list_id });
    
    if (!lead_ids || !Array.isArray(lead_ids) || lead_ids.length === 0) {
      return NextResponse.json(
        { error: 'lead_ids array is required' },
        { status: 400 }
      );
    }

    if (!target_campaign_id && !target_list_id) {
      return NextResponse.json(
        { error: 'Either target_campaign_id or target_list_id is required' },
        { status: 400 }
      );
    }

    const requestBody: any = {
      lead_ids,
    };

    if (target_campaign_id) {
      requestBody.target_campaign_id = target_campaign_id;
    }

    if (target_list_id) {
      requestBody.target_list_id = target_list_id;
    }

    const response = await fetch(
      `${INSTANTLY_API_BASE_URL}/api/v2/leads/move`,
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
      return NextResponse.json(
        { error: 'Failed to move leads', details: errorText },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    console.log('✅ Leads moved');
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { error: 'Failed to move leads', details: error.message },
      { status: 500 }
    );
  }
}

