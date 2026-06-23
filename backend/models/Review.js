const { supabase } = require('../config/supabase');
const { generateId } = require('../utils/helpers');

class Review {
  static async create(data) {
    const { data: review, error } = await supabase.from('reviews').insert([{
      id: generateId(), product_id: data.product_id, user_id: data.user_id,
      order_id: data.order_id || null, rating: data.rating, review_text: data.review_text || null
    }]).select().single();
    if (error) throw error;
    return review;
  }

  static async findByProductId(productId) {
    const { data, error } = await supabase.from('reviews').select('*, user:users(name)').eq('product_id', productId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  static async update(id, updates) {
    updates.updated_at = new Date();
    const { data, error } = await supabase.from('reviews').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  static async delete(id, userId) {
    const { error } = await supabase.from('reviews').delete().eq('id', id).eq('user_id', userId);
    if (error) throw error;
    return true;
  }
}

module.exports = Review;
