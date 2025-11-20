import { NextResponse } from "next/server";

// Validate E.164 phone number format (simple regex)
function isValidE164(phone: string): boolean {
  return /^\+[1-9]\d{1,14}$/.test(phone);
}

export async function POST(req: Request) {
  try {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;

    if (!sid || !token) {
      return NextResponse.json(
        { ok: false, error: "config_missing", details: "Twilio credentials not configured" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const from = body.from;
    const recipients = body.recipients || [];
    const message = body.body;
    const sendViaMessagingService = body.sendViaMessagingService || false;

    // Validation
    if (!message || !message.trim()) {
      return NextResponse.json(
        { ok: false, error: "invalid_payload", details: "Message body is required" },
        { status: 400 }
      );
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { ok: false, error: "invalid_payload", details: "At least one recipient is required" },
        { status: 400 }
      );
    }

    // Validate phone numbers
    const invalidRecipients = recipients.filter((r: string) => !isValidE164(r));
    if (invalidRecipients.length > 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "invalid_payload",
          details: `Invalid phone numbers (must be E.164 format): ${invalidRecipients.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Determine From field
    let fromField: string;
    if (sendViaMessagingService && messagingServiceSid) {
      fromField = messagingServiceSid;
    } else {
      if (!from || !isValidE164(from)) {
        return NextResponse.json(
          { ok: false, error: "invalid_payload", details: "Valid 'from' phone number is required" },
          { status: 400 }
        );
      }
      fromField = from;
    }

    // Rate limiting: send in batches with concurrency control
    const concurrency = 8;
    const results: any[] = [];
    const batches: string[][] = [];

    for (let i = 0; i < recipients.length; i += concurrency) {
      batches.push(recipients.slice(i, i + concurrency));
    }

    const credentials = Buffer.from(`${sid}:${token}`).toString("base64");
    const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

    for (const batch of batches) {
      const promises = batch.map(async (to: string) => {
        try {
          const params = new URLSearchParams();
          
          if (sendViaMessagingService && messagingServiceSid) {
            params.append("MessagingServiceSid", messagingServiceSid);
          } else {
            params.append("From", fromField);
          }
          
          params.append("To", to);
          params.append("Body", message);

          const resp = await fetch(url, {
            method: "POST",
            headers: {
              Authorization: `Basic ${credentials}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: params.toString(),
          });

          if (!resp.ok) {
            const txt = await resp.text();
            return {
              recipient: to,
              success: false,
              error: txt,
              status: resp.status,
            };
          }

          const d = await resp.json();
          return {
            recipient: to,
            success: true,
            sid: d.sid,
            status: d.status,
          };
        } catch (err: any) {
          return {
            recipient: to,
            success: false,
            error: String(err),
          };
        }
      });

      const settled = await Promise.allSettled(promises);
      const batchResults = settled.map((result) =>
        result.status === "fulfilled" ? result.value : { recipient: "unknown", success: false, error: String(result.reason) }
      );
      results.push(...batchResults);

      // Small delay between batches to avoid rate limits
      if (batches.length > 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    return NextResponse.json({ ok: true, results });
  } catch (err: any) {
    console.error("[twilio/send-sms] Error:", err);
    return NextResponse.json(
      { ok: false, error: "server_error", details: String(err) },
      { status: 500 }
    );
  }
}

