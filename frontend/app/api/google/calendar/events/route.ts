import { NextResponse } from "next/server";
import { getCalendarClient } from "@/lib/googleServiceAccount";

export async function GET() {
  try {
    const calendar = getCalendarClient();

    const now = new Date().toISOString();
    const res = await calendar.events.list({
      calendarId: "dthompson720@gmail.com",
      timeMin: now,
      singleEvents: true,
      orderBy: "startTime",
      maxResults: 20,
    });

    return NextResponse.json({ events: res.data.items || [] });
  } catch (err: any) {
    console.error("Calendar error:", err);
    return NextResponse.json(
      { error: "Calendar fetch failed", details: err.message },
      { status: 500 }
    );
  }
}
