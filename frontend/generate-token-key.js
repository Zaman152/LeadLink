// generate-token-key.js
// Helper script to generate NEXT_TOKEN_STORE_KEY
// Run with: node generate-token-key.js

const crypto = require('crypto');

const key = crypto.randomBytes(32).toString('hex');

console.log('\n✅ Generated 64-character hex key for NEXT_TOKEN_STORE_KEY:\n');
console.log(key);
console.log('\n📝 Add this to your .env.local file:');
console.log(`NEXT_TOKEN_STORE_KEY=${key}\n`);

