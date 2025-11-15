import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parentCampaign = searchParams.get('parent_campaign');
  
  try {
    console.log('🔄 Fetching subsequences from Instantly.ai...');
    
    const url = new URL(`${INSTANTLY_API_BASE_URL}/api/v2/subsequences`);
    if (parentCampaign) {
      url.searchParams.append('parent_campaign', parentCampaign);
    }
    
    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${INSTANTLY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📡 Response Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Instantly API Error:', errorText);
      
      // Return mock data as fallback
      const mockData = {
        items: [],
      };
      console.warn('⚠️ API failed, returning mock data as fallback');
      return NextResponse.json(mockData);
    }
    
    const data = await response.json();
    console.log('✅ Subsequences fetched:', data?.items?.length || 0);
    
    // Ensure we return data in expected format
    if (data.items) {
      return NextResponse.json(data);
    } else if (Array.isArray(data)) {
      return NextResponse.json({ items: data });
    }
    
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    
    // Return mock data as fallback
    const mockData = {
      items: [],
    };
    return NextResponse.json(mockData);
  }
}

