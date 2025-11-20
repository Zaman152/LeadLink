import { NextRequest, NextResponse } from 'next/server';

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;

if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
  console.error('❌ TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN not configured in environment variables');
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
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
      return NextResponse.json(
        { ok: false, error: 'Twilio credentials not configured' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const direction = searchParams.get('direction'); // 'inbound' or 'outbound'
    const phoneNumber = searchParams.get('phone_number');
    const limit = searchParams.get('limit') || '1000';

    // Build Twilio API URL
    const twilioUrl = new URL(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`
    );

    // Add filters
    if (startDate) {
      twilioUrl.searchParams.set('DateSent>=', startDate);
    }
    if (endDate) {
      twilioUrl.searchParams.set('DateSent<=', endDate);
    }
    if (direction) {
      twilioUrl.searchParams.set('Direction', direction);
    }
    if (phoneNumber) {
      // Twilio supports filtering by To or From
      twilioUrl.searchParams.set('To', phoneNumber);
    }
    twilioUrl.searchParams.set('PageSize', limit);

    console.log('🔄 Fetching messages from Twilio...');
    console.log('📡 Endpoint:', twilioUrl.toString().replace(TWILIO_AUTH_TOKEN || '', '***'));

    // Basic auth for Twilio
    const credentials = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');

    const response = await fetchWithRetry(twilioUrl.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Twilio API Error:', response.status, errorText);
      return NextResponse.json(
        { ok: false, error: `Twilio API error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    const messages = data.messages || [];

    console.log('✅ Messages fetched:', messages.length);

    // Normalize messages to our format
    const normalizedMessages = messages.map((msg: any) => ({
      date: msg.date_sent || msg.date_created,
      direction: msg.direction || (msg.to?.startsWith('+') ? 'outbound' : 'inbound'),
      status: msg.status,
      error_code: msg.error_code || null,
      error_message: msg.error_message || null,
      body: msg.body || '',
      to: msg.to || '',
      from: msg.from || '',
      sid: msg.sid || '',
      price: msg.price || null,
      price_unit: msg.price_unit || null,
    }));

    return NextResponse.json({
      ok: true,
      endpoint: twilioUrl.toString().replace(TWILIO_AUTH_TOKEN || '', '***'),
      raw: {
        messages: normalizedMessages,
        total: normalizedMessages.length,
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

