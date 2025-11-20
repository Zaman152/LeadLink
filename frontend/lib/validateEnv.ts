// lib/validateEnv.ts
// Helper to validate required environment variables

export function validateGoogleEnv(): { valid: boolean; missing: string[] } {
  const required = [
    'GOOGLE_SERVICE_ACCOUNT_EMAIL',
    'GOOGLE_SERVICE_ACCOUNT_KEY',
  ];
  
  const missing: string[] = [];
  
  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }
  
  return {
    valid: missing.length === 0,
    missing,
  };
}

export function validateSupabaseEnv(): { valid: boolean; missing: string[] } {
  const required = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
  ];
  
  const missing: string[] = [];
  
  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }
  
  return {
    valid: missing.length === 0,
    missing,
  };
}

export function getEnvErrorMessage(missing: string[]): string {
  if (missing.length === 0) return '';
  return `Missing required environment variables: ${missing.join(', ')}. Please add them to .env.local`;
}

