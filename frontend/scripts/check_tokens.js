// scripts/check_tokens.js
// Safe script to check token metadata (does NOT print secrets)
// Run with: NEXT_TOKEN_STORE_KEY=<your-key> node scripts/check_tokens.js

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const KEY_HEX = process.env.NEXT_TOKEN_STORE_KEY;
if (!KEY_HEX) { 
  console.error('❌ Set NEXT_TOKEN_STORE_KEY in env before running');
  console.error('Example: NEXT_TOKEN_STORE_KEY=your64hexkey node scripts/check_tokens.js');
  process.exit(1); 
}

const KEY = Buffer.from(KEY_HEX, 'hex');
if (KEY.length !== 32) {
  console.error('❌ NEXT_TOKEN_STORE_KEY must be 64 hex characters (32 bytes)');
  process.exit(1);
}

const FILE = path.join(process.cwd(), '.data', 'google_tokens.json.enc');

if (!fs.existsSync(FILE)) { 
  console.log('ℹ️  No token file found at:', FILE);
  console.log('   This is normal if you haven\'t connected Google Calendar yet.');
  process.exit(0); 
}

try {
  const raw = fs.readFileSync(FILE, 'utf8');
  const env = JSON.parse(raw);
  const iv = Buffer.from(env.iv, 'hex');
  const authTag = Buffer.from(env.authTag, 'hex');
  const ct = Buffer.from(env.data, 'hex');
  
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  decipher.setAuthTag(authTag);
  const plain = Buffer.concat([decipher.update(ct), decipher.final()]);
  const store = JSON.parse(plain.toString('utf8'));

  console.log('\n✅ Token file decrypted successfully\n');
  console.log('📋 Token metadata (no secrets shown):\n');
  
  for (const uid of Object.keys(store)) {
    const rec = store[uid];
    const expiryDate = new Date(rec.expiry_date);
    const now = Date.now();
    const isExpired = rec.expiry_date < now;
    const expiresIn = Math.floor((rec.expiry_date - now) / 1000 / 60); // minutes
    
    console.log(`User ID: ${uid}`);
    console.log(`  ✓ Has access_token: ${!!rec.access_token}`);
    console.log(`  ✓ Has refresh_token: ${!!rec.refresh_token}`);
    console.log(`  ✓ Token type: ${rec.token_type || 'Bearer'}`);
    console.log(`  ✓ Scope: ${rec.scope ? rec.scope.substring(0, 50) + '...' : 'N/A'}`);
    console.log(`  ✓ Expiry: ${expiryDate.toISOString()}`);
    console.log(`  ✓ Status: ${isExpired ? '❌ EXPIRED' : `✅ Valid (expires in ${expiresIn} minutes)`}`);
    console.log(`  ✓ Created: ${rec.created_at || 'N/A'}`);
    console.log(`  ✓ Updated: ${rec.updated_at || 'N/A'}`);
    console.log('');
  }
} catch (err) {
  console.error('❌ Error reading token file:', err.message);
  if (err.message.includes('bad decrypt') || err.message.includes('Unsupported state')) {
    console.error('   This usually means NEXT_TOKEN_STORE_KEY is incorrect.');
  }
  process.exit(1);
}

