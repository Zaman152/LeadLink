import { NextRequest, NextResponse } from 'next/server';

// Environment variables
const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

// Mock data for testing
const mockCampaigns = [
  {
    id: '1',
    name: 'Quota Doctor | B2B SaaS | Nov 02',
    description: 'B2B SaaS outreach campaign',
    status: 1, // 1 = active, 0 = paused
    completion_percentage: 0,
    sequence_started: 494,
    open_rate_disabled: true,
    click_rate_disabled: true,
    opportunities: 3,
    opportunities_value: 3000,
    conversions: 0,
    conversions_value: 0,
    leadCount: 494,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Test Campaign',
    description: 'Test campaign for development',
    status: 0, // Paused
    completion_percentage: 50,
    sequence_started: 100,
    opportunities: 1,
    opportunities_value: 1000,
    conversions: 0,
    conversions_value: 0,
    leadCount: 100,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export async function GET(request: NextRequest) {
  console.log('🔍 Campaigns API route called (GET)');

  try {
    // Try to fetch from Instantly.ai API
    console.log('Fetching campaigns from Instantly.ai...');
    
    const response = await fetch(`${INSTANTLY_API_BASE_URL}/api/v2/campaigns`, {
      headers: {
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Fetched campaigns from Instantly.ai');
      
      // Transform Instantly.ai data to match our Campaign interface
      const campaigns = Array.isArray(data) ? data : data.campaigns || [];
      const transformed = campaigns.map((campaign: any) => ({
        id: campaign.id || campaign.campaign_id,
        name: campaign.name || campaign.campaign_name,
        description: campaign.description || null,
        status: campaign.status || 0,
        leadCount: campaign.sequence_started || 0,
        createdAt: campaign.created_at || new Date().toISOString(),
        updatedAt: campaign.updated_at || new Date().toISOString(),
      }));
      
      return NextResponse.json(transformed);
    } else {
      console.warn('⚠️ Instantly.ai API failed, using mock data');
      return NextResponse.json(mockCampaigns);
    }
  } catch (error: any) {
    console.error('❌ Campaigns API error:', error);
    console.warn('⚠️ Using mock data as fallback');
    return NextResponse.json(mockCampaigns);
  }
}

export async function POST(request: NextRequest) {
  console.log('🔍 Campaigns API route called (POST)');

  try {
    const body = await request.json();
    console.log('Creating campaign:', body);

    // For now, return mock response
    // In production, you would create campaign in Instantly.ai or your database
    const newCampaign = {
      id: Date.now().toString(),
      name: body.name,
      description: body.description || null,
      status: 1,
      leadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('✅ Campaign created (mock)');
    return NextResponse.json(newCampaign, { status: 201 });
  } catch (error: any) {
    console.error('❌ Create campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to create campaign', details: error.message },
      { status: 500 }
    );
  }
}

