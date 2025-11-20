// lib/serverTokenStore.ts
// Server-only encrypted token storage using AES-256-GCM
// DO NOT import this in client-side code

import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

function getEncryptionKey(): Buffer {
  const KEY_HEX = process.env.NEXT_TOKEN_STORE_KEY;

  if (!KEY_HEX) {
    throw new Error(
      "Missing NEXT_TOKEN_STORE_KEY in .env.local. " +
      "Generate a 32-byte (64 hex characters) key: openssl rand -hex 32"
    );
  }

  // Validate key length (32 bytes = 64 hex characters for AES-256)
  try {
    const KEY = Buffer.from(KEY_HEX, "hex");
    if (KEY.length !== 32) {
      throw new Error(`NEXT_TOKEN_STORE_KEY must be 64 hex characters (32 bytes), got ${KEY.length} bytes`);
    }
    return KEY;
  } catch (err: any) {
    throw new Error(`Invalid NEXT_TOKEN_STORE_KEY format: ${err.message}`);
  }
}

const FILE_PATH = process.env.SERVER_TOKEN_STORE_PATH ?? 
  path.join(process.cwd(), ".data", "google_tokens.json.enc");

interface TokenStore {
  [userId: string]: {
    access_token: string;
    refresh_token: string | null;
    expiry_date: number;
    scope: string | null;
    token_type: string;
    created_at: string;
    updated_at: string;
  };
}

interface EncryptedFile {
  iv: string;
  authTag: string;
  data: string;
}

async function ensureDirectoryExists(filePath: string): Promise<void> {
  const dir = path.dirname(filePath);
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
}

async function encryptAndWrite(obj: TokenStore): Promise<void> {
  await ensureDirectoryExists(FILE_PATH);
  
  const KEY = getEncryptionKey();
  const json = JSON.stringify(obj);
  const iv = crypto.randomBytes(12); // 12 bytes for GCM
  const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv);
  
  let encrypted = cipher.update(json, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag();
  
  const encryptedFile: EncryptedFile = {
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    data: encrypted
  };
  
  const tempPath = FILE_PATH + ".tmp";
  await fs.writeFile(tempPath, JSON.stringify(encryptedFile), "utf8");
  
  // Set restrictive permissions on POSIX systems
  try {
    await fs.chmod(tempPath, 0o600);
  } catch {
    // Ignore chmod errors on Windows
  }
  
  // Atomic rename
  await fs.rename(tempPath, FILE_PATH);
}

async function readAndDecrypt(): Promise<TokenStore | null> {
  try {
    await fs.access(FILE_PATH);
  } catch {
    return null; // File doesn't exist yet
  }
  
  const KEY = getEncryptionKey();
  const fileContent = await fs.readFile(FILE_PATH, "utf8");
  const encryptedFile: EncryptedFile = JSON.parse(fileContent);
  
  const iv = Buffer.from(encryptedFile.iv, "hex");
  const authTag = Buffer.from(encryptedFile.authTag, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", KEY, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedFile.data, "hex", "utf8");
  decrypted += decipher.final("utf8");
  
  return JSON.parse(decrypted) as TokenStore;
}

export async function saveTokens(
  userId: string | null,
  tokens: {
    access_token: string;
    refresh_token?: string | null;
    expiry_date: number;
    scope?: string | null;
    token_type?: string;
  }
): Promise<void> {
  const uid = userId ?? "default";
  
  console.log("[serverTokenStore] Saving tokens for user:", uid);
  
  const store = await readAndDecrypt() ?? {};
  
  store[uid] = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token ?? null,
    expiry_date: tokens.expiry_date,
    scope: tokens.scope ?? null,
    token_type: tokens.token_type ?? "Bearer",
    created_at: store[uid]?.created_at ?? new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  await encryptAndWrite(store);
  console.log("[serverTokenStore] Tokens saved successfully");
}

export async function getTokens(userId: string | null): Promise<any | null> {
  const uid = userId ?? "default";
  
  console.log("[serverTokenStore] Getting tokens for user:", uid);
  
  const store = await readAndDecrypt();
  if (!store || !store[uid]) {
    console.log("[serverTokenStore] No tokens found for user:", uid);
    return null;
  }
  
  console.log("[serverTokenStore] Tokens retrieved successfully");
  return store[uid];
}

export async function deleteTokens(userId: string | null): Promise<void> {
  const uid = userId ?? "default";
  
  console.log("[serverTokenStore] Deleting tokens for user:", uid);
  
  const store = await readAndDecrypt();
  if (!store) {
    return; // Nothing to delete
  }
  
  delete store[uid];
  await encryptAndWrite(store);
  console.log("[serverTokenStore] Tokens deleted successfully");
}

