import { NextResponse } from "next/server";

export async function GET() {
  try {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;

    if (!sid || !token) {
      console.error("[twilio/numbers] Twilio credentials not configured");
      return NextResponse.json(
        { ok: false, error: "config_missing", details: "Twilio credentials not configured" },
        { status: 500 }
      );
    }

    const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json`;
    const credentials = Buffer.from(`${sid}:${token}`).toString("base64");

    console.log("[twilio/numbers] Fetching Twilio phone numbers...");

    const resp = await fetch(url, {
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    });

    if (!resp.ok) {
      const txt = await resp.text();
      console.error("[twilio/numbers] Twilio API error:", resp.status);
      // Don't log the full error text as it might contain sensitive info
      return NextResponse.json(
        { ok: false, error: "twilio_error", details: txt },
        { status: resp.status }
      );
    }

    const data = await resp.json();
    const items = (data?.incoming_phone_numbers || []).map((n: any) => ({
      sid: n.sid,
      phone_number: n.phone_number,
      friendly_name: n.friendly_name || n.phone_number,
      capabilities: n.capabilities || {},
    }));

    console.log(`[twilio/numbers] Got ${items.length} numbers`);

    return NextResponse.json({ ok: true, items });
  } catch (err: any) {
    console.error("[twilio/numbers] Error:", err.message || String(err));
    return NextResponse.json(
      { ok: false, error: "server_error", details: String(err) },
      { status: 500 }
    );
  }
}

