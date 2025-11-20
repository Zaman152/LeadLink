// lib/googleTokensServer.ts
// Server-only token management using encrypted file store
// DO NOT import this in client-side code

import { saveTokens, getTokens, deleteTokens } from "./serverTokenStore";
import { validateGoogleEnv } from "./validateEnv";

export async function saveGoogleTokens(
  tokens: {
    access_token: string;
    refresh_token?: string | null;
    scope?: string | null;
    token_type?: string;
    expires_in?: number;
  },
  userId: string | null = "default"
): Promise<void> {
  const validation = validateGoogleEnv();
  if (!validation.valid) {
    throw new Error("Google OAuth credentials not configured");
  }

  const expiry_date = Date.now() + ((tokens.expires_in ?? 3600) * 1000);
  
  await saveTokens(userId, {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token ?? null,
    expiry_date,
    scope: tokens.scope ?? null,
    token_type: tokens.token_type ?? "Bearer"
  });
}

export async function getGoogleTokens(userId: string | null = "default"): Promise<any | null> {
  return await getTokens(userId);
}

export async function refreshGoogleToken(
  tokensRecord: any,
  userId: string | null = "default"
): Promise<any> {
  if (!tokensRecord?.refresh_token) {
    throw new Error("No refresh token available");
  }

  const validation = validateGoogleEnv();
  if (!validation.valid) {
    throw new Error("Google OAuth credentials not configured");
  }

  console.log("[googleTokensServer] Refreshing token...");

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    client_secret: process.env.GOOGLE_CLIENT_SECRET!,
    grant_type: "refresh_token",
    refresh_token: tokensRecord.refresh_token
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString()
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error("[googleTokensServer] Token refresh failed:", res.status);
    
    // If refresh fails, delete stored tokens (they're invalid)
    try {
      await deleteTokens(userId);
    } catch (deleteErr) {
      console.error("[googleTokensServer] Error deleting invalid tokens:", deleteErr);
    }
    
    throw new Error(`Failed to refresh token: ${res.status}`);
  }

  const newTokens = await res.json();
  
  if (!newTokens.access_token) {
    throw new Error("No access_token in refresh response");
  }

  const merged = {
    ...tokensRecord,
    access_token: newTokens.access_token,
    refresh_token: newTokens.refresh_token ?? tokensRecord.refresh_token,
    expiry_date: Date.now() + ((newTokens.expires_in ?? 3600) * 1000),
    updated_at: new Date().toISOString()
  };

  await saveGoogleTokens(merged, userId);
  console.log("[googleTokensServer] Token refreshed successfully");
  
  return merged;
}

