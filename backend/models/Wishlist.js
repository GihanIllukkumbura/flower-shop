const { supabase } = require('../config/supabase');
const { generateId } = require('../utils/helpers');

class Wishlist {
  static async getByUserId(userId) {
    const { data, error } = await supabase.from('wishlist').select('*, product:products(*)').eq('user_id', userId);
    if (error) throw error;
    return data;
  }

  static async addItem(userId, productId) {
    const { data: existing } = await supabase.from('wishlist').select('*').eq('user_id', userId).eq('product_id', productId).single();
    if (existing) return existing;
    const { data, error } = await supabase.from('wishlist').insert([{ id: generateId(), user_id: userId, product_id: productId }]).select().single();
    if (error) throw error;
    return data;
  }

  static async removeItem(userId, productId) {
    const { error } = await supabase.from('wishlist').delete().eq('user_id', userId).eq('product_id', productId);
    if (error) throw error;
    return true;
  }
}

module.exports = Wishlist;
