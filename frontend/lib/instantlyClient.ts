import { InstantlyApiError } from "./instantly-types";

const DEFAULT_BASE_URL = "https://api.instantly.ai";
const RETRYABLE_STATUS = new Set([500, 502, 503, 504]);

export interface InstantlyFetchOptions {
  retries?: number;
  backoffMs?: number;
  signal?: AbortSignal;
}

export async function instantlyFetch(
  path: string,
  params: URLSearchParams,
  options: InstantlyFetchOptions = {}
) {
  const apiKey = process.env.INSTANTLY_API_KEY;
  if (!apiKey) {
    throw new InstantlyApiError(
      "INSTANTLY_API_KEY is not configured. Add it to your environment with campaigns:read scope.",
      500
    );
  }

  const baseUrl = process.env.INSTANTLY_API_BASE_URL || DEFAULT_BASE_URL;
  const url = `${baseUrl}${path}?${params.toString()}`;

  const maxRetries = options.retries ?? 2;
  const baseDelay = options.backoffMs ?? 250;

  let attempt = 0;
  while (true) {
    attempt += 1;
    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: options.signal,
      });

      const text = await res.text();
      console.log(
        `[InstantlyClient] ${res.status} ${path} (attempt ${attempt}): ${text}`
      );

      if (!res.ok) {
        if (
          RETRYABLE_STATUS.has(res.status) &&
          attempt <= maxRetries + 1
        ) {
          await delay(baseDelay * attempt);
          continue;
        }

        throw new InstantlyApiError(
          "Instantly API request failed.",
          res.status,
          text || res.statusText
        );
      }

      try {
        return JSON.parse(text);
      } catch (error) {
        throw new InstantlyApiError(
          "Instantly API returned invalid JSON.",
          502,
          String(error)
        );
      }
    } catch (error: any) {
      if (error instanceof InstantlyApiError) {
        throw error;
      }

      if (attempt <= maxRetries + 1) {
        await delay(baseDelay * attempt);
        continue;
      }

      throw new InstantlyApiError(
        "Instantly API request failed.",
        502,
        String(error?.message || error)
      );
    }
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}


