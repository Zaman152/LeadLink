import { NextRequest, NextResponse } from 'next/server';

const INSTANTLY_API_BASE_URL = process.env.INSTANTLY_API_BASE_URL || 'https://api.instantly.ai';
const INSTANTLY_API_KEY = process.env.INSTANTLY_API_KEY || 'YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { campaign_id, leads } = body;
    
    console.log('🔄 Adding leads to campaign...', { campaign_id, leadCount: leads?.length || 0 });
    
    if (!campaign_id || !leads || !Array.isArray(leads)) {
      return NextResponse.json(
        { error: 'campaign_id and leads array are required' },
        { status: 400 }
      );
    }

    // Transform leads to Instantly.ai format
    const instantlyLeads = leads.map((lead: any) => {
      const instantlyLead: any = {
        email: lead.email || lead['Email Address'],
        first_name: lead.first_name || lead.firstName || lead['First Name'],
        last_name: lead.last_name || lead.lastName || lead['Last Name'],
        company_name: lead.company || lead.companyName || lead['Company'],
        website: lead.website || lead.companyUrl || lead['Company URL'],
        phone_number: lead.phone || lead.phoneNumber || lead['Phone Number'],
      };

      // Add custom variables for any additional fields
      const customVariables: any = {};
      
      if (lead.headline) customVariables.headline = lead.headline;
      if (lead.location) customVariables.location = lead.location;
      if (lead.jobTitle) customVariables.job_title = lead.jobTitle;
      if (lead.linkedinUrl) customVariables.linkedin_url = lead.linkedinUrl;
      
      // Map any other fields from the lead
      Object.keys(lead).forEach((key) => {
        if (!['email', 'first_name', 'last_name', 'company_name', 'website', 'phone_number'].includes(key)) {
          const cleanKey = key.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
          if (lead[key] !== null && lead[key] !== undefined && lead[key] !== '') {
            customVariables[cleanKey] = lead[key];
          }
        }
      });

      if (Object.keys(customVariables).length > 0) {
        instantlyLead.custom_variables = customVariables;
      }

      return instantlyLead;
    });

    const requestBody = {
      campaign_id,
      leads: instantlyLeads,
    };

    const response = await fetch(
      `${INSTANTLY_API_BASE_URL}/api/v2/leads`,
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
        { error: 'Failed to add leads', details: errorText },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    console.log('✅ Leads added:', data);
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    return NextResponse.json(
      { error: 'Failed to add leads', details: error.message },
      { status: 500 }
    );
  }
}

