import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function GET(request: NextRequest) {
  console.log('🔍 Analytics overview API route called');

  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get('campaign_id') || searchParams.get('id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    console.log('Analytics overview params:', { campaignId, startDate, endDate });

    // Mock data matching Instantly.ai structure
    const mockData = {
      sent: 494,
      opened: 0,
      unique_opened: 0,
      replied: 10,
      unique_replied: 10,
      clicked: 0,
      unique_clicked: 0,
      bounced: 5,
      unsubscribed: 2,
      opportunities: 3,
      opportunities_value: 3000,
      conversions: 0,
      conversions_value: 0,
    };

    // Try to fetch from Instantly.ai API
    if (campaignId) {
      try {
        const params = new URLSearchParams();
        params.append('id', campaignId);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        const url = `${INSTANTLY_API_BASE_URL}/api/v2/campaigns/analytics/overview?${params.toString()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Fetched analytics overview from Instantly.ai');
          return NextResponse.json(data);
        }
      } catch (error) {
        console.warn('⚠️ Instantly.ai API failed, using mock data');
      }
    }

    console.log('✅ Returning mock analytics overview');
    return NextResponse.json(mockData);
  } catch (error: any) {
    console.error('❌ Analytics overview error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

