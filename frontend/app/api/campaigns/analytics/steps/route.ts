import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function GET(request: NextRequest) {
  console.log('🔍 Step analytics API route called');

  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get('campaign_id') || searchParams.get('id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    console.log('Step analytics params:', { campaignId, startDate, endDate });

    // Mock step analytics data
    const mockData = [
      {
        step: '1',
        variant: 'A',
        sent: 494,
        opened: 0,
        unique_opened: 0,
        open_rate: 0,
        replied: 10,
        unique_replied: 10,
        reply_rate: 2.02,
        clicked: 0,
        unique_clicked: 0,
        click_rate: 0,
        opportunities: 3,
      },
      {
        step: '2',
        variant: 'A',
        sent: 484,
        opened: 5,
        unique_opened: 4,
        open_rate: 0.83,
        replied: 2,
        unique_replied: 2,
        reply_rate: 0.41,
        clicked: 1,
        unique_clicked: 1,
        click_rate: 0.21,
        opportunities: 1,
      },
    ];

    // Try to fetch from Instantly.ai API
    if (campaignId) {
      try {
        const params = new URLSearchParams();
        params.append('campaign_id', campaignId);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        const url = `${INSTANTLY_API_BASE_URL}/api/v2/campaigns/analytics/steps?${params.toString()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Fetched step analytics from Instantly.ai');
          return NextResponse.json(Array.isArray(data) ? data : data.data || []);
        }
      } catch (error) {
        console.warn('⚠️ Instantly.ai API failed, using mock data');
      }
    }

    console.log('✅ Returning mock step analytics');
    return NextResponse.json(mockData);
  } catch (error: any) {
    console.error('❌ Step analytics error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

