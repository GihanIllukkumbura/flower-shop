const { supabase, supabaseAdmin } = require('../config/supabase');

function writeClientOrThrow() {
  if (!process.env.SUPABASE_SERVICE_KEY) {
    throw new Error('Supabase service key missing: set SUPABASE_SERVICE_KEY in backend/.env to allow server-side writes (bypassing RLS).');
  }
  return supabaseAdmin;
}

class Cart {
  static async getByUserId(userId) {
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(id, name, price, discount_price, image_url)')
      .eq('user_id', userId);
    if (error) throw error;
    return data;
  }

  static async addItem(userId, productId, quantity = 1, customization = null) {
    const client = writeClientOrThrow();
    const { data: existing } = await supabase
      .from('cart_items').select('*')
      .eq('user_id', userId).eq('product_id', productId).single();
    if (existing) {
      const { data, error } = await client.from('cart_items')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id).select().single();
      if (error) throw error;
      return data;
    }
    const payload = { user_id: userId, product_id: productId, quantity };
    if (customization) payload.customization = customization;
    const { data, error } = await client.from('cart_items')
      .insert([payload]).select().single();
    if (error) throw error;
    return data;
  }

  static async updateItem(itemId, quantity) {
    const client = writeClientOrThrow();
    const { data, error } = await client.from('cart_items').update({ quantity }).eq('id', itemId).select().single();
    if (error) throw error;
    return data;
  }

  static async removeItem(itemId, userId) {
    const client = writeClientOrThrow();
    const { error } = await client.from('cart_items').delete().eq('id', itemId).eq('user_id', userId);
    if (error) throw error;
    return true;
  }

  static async clearCart(userId) {
    const client = writeClientOrThrow();
    const { error } = await client.from('cart_items').delete().eq('user_id', userId);
    if (error) throw error;
    return true;
  }
}

module.exports = Cart;
