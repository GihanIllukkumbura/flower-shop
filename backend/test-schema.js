global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://hwlggohnlowtyohgcijg.supabase.co', 'sb_publishable_ZuPLiQctLl0Yn_WvkhEGEw_SZlgNf77', { auth: { persistSession: false } });

async function test() {
  // Try with role instead of is_seller/is_admin
  const { data, error } = await supabase.from('users').insert([{
    email: 'schema_test_' + Date.now() + '@test.com',
    name: 'Schema Test',
    role: 'user'
  }]).select().single();

  console.log('Insert with role:');
  console.log('data:', JSON.stringify(data, null, 2));
  console.log('error:', error ? JSON.stringify(error, null, 2) : 'none');

  if (data?.id) {
    await supabase.from('users').delete().eq('id', data.id);
    console.log('Cleaned up');
  }
}

test().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
