const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://hwlggohnlowtyohgcijg.supabase.co', 'sb_publishable_ZuPLiQctLl0Yn_WvkhEGEw_SZlgNf77', { auth: { persistSession: false } });

async function test() {
  const { data, error } = await supabase.from('users').select('*').limit(1);
  console.log('users select:', { data, error: error?.message, code: error?.code });

  const { data: d2, error: e2 } = await supabase.from('profiles').select('*').limit(1);
  console.log('profiles select:', { data: d2, error: e2?.message, code: e2?.code });

  const { data: d3, error: e3 } = await supabase.from('products').select('*').limit(1);
  console.log('products select:', { data: d3, error: e3?.message, code: e3?.code });
}

test().then(() => process.exit());
