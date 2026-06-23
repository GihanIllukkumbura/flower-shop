const { supabase, supabaseAdmin } = require('../config/supabase');

function writeClientOrThrow() {
  if (supabaseAdmin === supabase) {
    throw new Error('Supabase secret key missing: set SUPABASE_SECRET_KEY (sb_secret_...) or SUPABASE_SERVICE_KEY in backend/.env to allow server-side writes (bypassing RLS).');
  }
  return supabaseAdmin;
}

class Product {
  static async findAll(filters = {}) {
    let query = supabase.from('products').select('*');
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.occasion) query = query.eq('occasion', filters.occasion);
    if (filters.search) query = query.ilike('name', `%${filters.search}%`);
    if (filters.minPrice) query = query.gte('price', filters.minPrice);
    if (filters.maxPrice) query = query.lte('price', filters.maxPrice);
    if (filters.sellerId) query = query.eq('seller_id', filters.sellerId);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  static async findById(id) {
    const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async create(product) {
    const client = writeClientOrThrow();
    // Try insert; if seller_id column doesn't exist, retry without it
    const { data, error } = await client.from('products').insert([product]).select().single();
    if (error && error.message && error.message.includes('seller_id')) {
      const { seller_id, ...rest } = product;
      const { data: d2, error: e2 } = await client.from('products').insert([rest]).select().single();
      if (e2) throw e2;
      return d2;
    }
    if (error) throw error;
    return data;
  }

  static async update(id, updates) {
    const client = writeClientOrThrow();
    updates.updated_at = new Date();
    const { data, error } = await client.from('products').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  static async delete(id) {
    const client = writeClientOrThrow();
    const { error } = await client.from('products').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  static async getCategories() {
    const { data, error } = await supabase.from('products').select('category').not('category', 'is', null);
    if (error) throw error;
    return [...new Set(data.map(p => p.category))];
  }
}

module.exports = Product;
