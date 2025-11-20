import { supabaseAdmin } from "./supabaseAdmin";

const TABLE = "google_tokens";
const EXPIRY_FALLBACK_MS = 60 * 60 * 1000; // 1 hour
const REFRESH_BUFFER_MS = 60 * 1000; // 1 minute

type TokenInput = {
  access_token: string;
  refresh_token?: string | null;
  scope?: string | null;
  token_type?: string | null;
  expires_in?: number;
  expiry_date?: number;
};

export type GoogleTokensRecord = {
  user_id: string;
  access_token: string;
  refresh_token: string | null;
  scope: string | null;
  token_type: string | null;
  expiry_date: number | null;
};

function resolveExpiry(tokens: TokenInput) {
  if (tokens.expiry_date) return tokens.expiry_date;
  const expiresInMs = (tokens.expires_in ?? EXPIRY_FALLBACK_MS / 1000) * 1000;
  return Date.now() + expiresInMs;
}

export async function saveGoogleTokens(tokens: TokenInput, userId = "default") {
  if (!tokens.access_token) {
    throw new Error("Missing access_token");
  }

  const payload = {
    user_id: userId,
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token ?? null,
    scope: tokens.scope ?? null,
    token_type: tokens.token_type ?? "Bearer",
    expiry_date: resolveExpiry(tokens),
  };

  const { error } = await supabaseAdmin.from(TABLE).upsert(payload, {
    onConflict: "user_id",
  });

  if (error) {
    throw new Error(`Failed to save Google tokens: ${error.message}`);
  }

  return payload;
}

export async function getGoogleTokens(userId = "default") {
  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load Google tokens: ${error.message}`);
  }

  return data as GoogleTokensRecord | null;
}

export async function refreshGoogleToken(
  tokensRecord: GoogleTokensRecord,
  userId = "default"
) {
  if (!tokensRecord?.refresh_token) {
    throw new Error("No refresh token available");
  }

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    throw new Error("Missing Google OAuth env vars");
  }

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    refresh_token: tokensRecord.refresh_token,
    grant_type: "refresh_token",
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to refresh Google token: ${body}`);
  }

  const refreshed = await res.json();

  const merged: TokenInput = {
    access_token: refreshed.access_token,
    refresh_token: refreshed.refresh_token ?? tokensRecord.refresh_token,
    scope: refreshed.scope ?? tokensRecord.scope ?? undefined,
    token_type: refreshed.token_type ?? tokensRecord.token_type ?? undefined,
    expires_in: refreshed.expires_in,
  };

  const saved = await saveGoogleTokens(merged, userId);
  return saved;
}

export async function getValidAccessToken(userId = "default") {
  const tokens = await getGoogleTokens(userId);
  if (!tokens) {
    throw new Error("No tokens found");
  }

  const expiry = tokens.expiry_date ?? 0;
  const now = Date.now();
  if (expiry - REFRESH_BUFFER_MS <= now) {
    const refreshed = await refreshGoogleToken(tokens, userId);
    return refreshed.access_token;
  }

  return tokens.access_token;
}
