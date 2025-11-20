import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Validate E.164 phone number format (conservative regex)
function isValidE164(phone: string): boolean {
  // E.164 format: optional +, then country code (1-9), then 7-14 digits
  return /^(\+?[1-9]\d{7,14})$/.test(phone);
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
    const recipientBodies = body.recipientBodies || {}; // Optional: { [phone]: resolvedBody }
    const useOutbox = process.env.USE_TWILIO_OUTBOX === 'true';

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

    // Validate phone numbers - check each recipient
    const validationResults = recipients.map((r: string) => {
      const trimmed = String(r).trim();
      const isValid = isValidE164(trimmed);
      return { recipient: trimmed, isValid };
    });

    const invalidRecipients = validationResults.filter(r => !r.isValid).map(r => r.recipient);
    if (invalidRecipients.length > 0) {
      console.error('[twilio/send-sms] Invalid recipients:', invalidRecipients);
      return NextResponse.json(
        {
          ok: false,
          error: "invalid_payload",
          details: `Invalid phone numbers (must be E.164 format): ${invalidRecipients.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Determine From field - use messaging service if from not provided
    let useMessagingService = false;
    if (!from && messagingServiceSid) {
      useMessagingService = true;
    } else if (!from || !isValidE164(from)) {
      return NextResponse.json(
        { ok: false, error: "invalid_payload", details: "Valid 'from' phone number is required (or set TWILIO_MESSAGING_SERVICE_SID)" },
        { status: 400 }
      );
    }

    console.log(`[twilio/send-sms] Sending to ${recipients.length} recipients:`, recipients);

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
          // Use per-recipient body if provided, otherwise use default message
          const messageBody = recipientBodies[to] || message;
          
          const params = new URLSearchParams();
          
          if (useMessagingService && messagingServiceSid) {
            params.append("MessagingServiceSid", messagingServiceSid);
          } else {
            params.append("From", from!);
          }
          
          params.append("To", to);
          params.append("Body", messageBody);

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
            // Extract error message from Twilio response if possible
            let errorMsg = txt;
            try {
              const errorJson = JSON.parse(txt);
              errorMsg = errorJson.message || errorJson.details || txt;
            } catch {
              // Use text as-is
            }
            return {
              recipient: to,
              success: false,
              error: errorMsg,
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

      // Small delay between batches to avoid rate limits (200-400ms)
      if (batches.length > 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    // Save to outbox if enabled
    if (useOutbox) {
      try {
        const outboxRecords = results.map((r) => ({
          sid: r.sid || null,
          to: r.recipient,
          from: from || null,
          messaging_service_sid: useMessagingService ? messagingServiceSid : null,
          body: recipientBodies[r.recipient] || message,
          status: r.success ? (r.status || 'queued') : 'failed',
          error_code: r.success ? null : String(r.status || 'unknown'),
          error_message: r.success ? null : (r.error || 'Unknown error'),
          direction: 'outbound',
          created_at: new Date().toISOString(),
        }));

        const { error: outboxError } = await supabaseAdmin
          .from('twilio_messages')
          .upsert(outboxRecords, { onConflict: 'sid' });

        if (outboxError) {
          console.error('[twilio/send-sms] Failed to save to outbox:', outboxError.message);
          // Don't fail the request if outbox save fails
        } else {
          console.log(`[twilio/send-sms] Saved ${outboxRecords.length} messages to outbox`);
        }
      } catch (outboxErr: any) {
        console.error('[twilio/send-sms] Outbox error:', outboxErr.message);
        // Don't fail the request if outbox save fails
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;
    console.log(`[twilio/send-sms] results summary: ${successCount} succeeded, ${failCount} failed`);
    if (failCount > 0) {
      console.log('[twilio/send-sms] Failed recipients:', results.filter(r => !r.success).map(r => ({ recipient: r.recipient, error: r.error })));
    }

    return NextResponse.json({ ok: true, results });
  } catch (err: any) {
    console.error("[twilio/send-sms] Error:", err.message || String(err));
    return NextResponse.json(
      { ok: false, error: "server_error", details: String(err) },
      { status: 500 }
    );
  }
}

