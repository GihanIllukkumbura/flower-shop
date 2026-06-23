global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://hwlggohnlowtyohgcijg.supabase.co', 'sb_publishable_ZuPLiQctLl0Yn_WvkhEGEw_SZlgNf77', { auth: { persistSession: false } });

async function test() {
  // Try to select specific columns to discover what exists
  const colsToTry = ['id', 'email', 'name', 'phone', 'password_hash', 'is_seller', 'is_admin', 'role', 'type', 'created_at', 'updated_at', 'seller_approval_status', 'password'];

  const results = {};
  for (const col of colsToTry) {
    const { data, error } = await supabase.from('users').select(col).limit(1);
    results[col] = error ? 'NO' : 'YES';
  }
  console.log('Users table columns:');
  for (const [col, status] of Object.entries(results)) {
    console.log(`  ${col}: ${status}`);
  }
}

test().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
