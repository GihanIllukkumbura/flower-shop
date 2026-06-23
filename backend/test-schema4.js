global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://hwlggohnlowtyohgcijg.supabase.co', 'sb_publishable_ZuPLiQctLl0Yn_WvkhEGEw_SZlgNf77', { auth: { persistSession: false } });

async function test() {
  const colsToTry = ['id', 'name', 'description', 'category', 'price', 'discount_price', 'stock_quantity', 'image_url', 'occasion', 'size', 'flower_types', 'seller_id', 'created_at', 'updated_at'];
  const results = {};
  for (const col of colsToTry) {
    const { data, error } = await supabase.from('products').select(col).limit(1);
    results[col] = error ? 'NO' : 'YES';
  }
  console.log('Products table columns:');
  for (const [col, status] of Object.entries(results)) {
    console.log('  ' + col + ': ' + status);
  }
}

test().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
