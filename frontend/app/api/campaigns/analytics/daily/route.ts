import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function GET(request: NextRequest) {
  console.log('🔍 Daily analytics API route called');

  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get('campaign_id') || searchParams.get('id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    console.log('Daily analytics params:', { campaignId, startDate, endDate });

    // Mock daily data for chart
    const mockData = [
      { date: '2024-10-16', sent: 50, opened: 10, unique_opened: 8, replies: 2, unique_replies: 2, clicks: 0, unique_clicks: 0 },
      { date: '2024-10-24', sent: 80, opened: 15, unique_opened: 12, replies: 3, unique_replies: 3, clicks: 1, unique_clicks: 1 },
      { date: '2024-11-01', sent: 120, opened: 25, unique_opened: 20, replies: 5, unique_replies: 4, clicks: 2, unique_clicks: 2 },
      { date: '2024-11-08', sent: 244, opened: 50, unique_opened: 40, replies: 8, unique_replies: 7, clicks: 3, unique_clicks: 3 },
    ];

    // Try to fetch from Instantly.ai API
    if (campaignId) {
      try {
        const params = new URLSearchParams();
        params.append('campaign_id', campaignId);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        const url = `${INSTANTLY_API_BASE_URL}/api/v2/campaigns/analytics/daily?${params.toString()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Fetched daily analytics from Instantly.ai');
          return NextResponse.json(Array.isArray(data) ? data : data.data || []);
        }
      } catch (error) {
        console.warn('⚠️ Instantly.ai API failed, using mock data');
      }
    }

    console.log('✅ Returning mock daily analytics');
    return NextResponse.json(mockData);
  } catch (error: any) {
    console.error('❌ Daily analytics error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

