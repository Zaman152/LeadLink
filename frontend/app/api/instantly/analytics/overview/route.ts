import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("id");
  const start_date = searchParams.get("start_date");
  const end_date = searchParams.get("end_date");

  if (!campaignId) {
    return NextResponse.json({ error: "Missing campaign id" }, { status: 400 });
  }

  const apiUrl = new URL("https://api.instantly.ai/api/v2/campaigns/analytics/overview");
  apiUrl.searchParams.set("ids", campaignId);
  if (start_date) apiUrl.searchParams.set("start_date", start_date);
  if (end_date) apiUrl.searchParams.set("end_date", end_date);
  // include expand_crm_events so you get full event data
  apiUrl.searchParams.set("expand_crm_events", "true");

  const apiKey = process.env.INSTANTLY_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing Instantly API key" }, { status: 500 });
  }

  const res = await fetch(apiUrl.toString(), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Instantly Analytics API error:", text);
    return NextResponse.json(
      { error: "Analytics fetch failed", details: text },
      { status: res.status }
    );
  }

  const data = await res.json();
  // data structure depends on Instantly API
  return NextResponse.json(data);
}

