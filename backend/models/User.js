const { supabase } = require('../config/supabase');
const { hashPassword } = require('../utils/helpers');

class User {
  static async findByEmail(email) {
    const { data, error } = await supabase.from('users').select('*').eq('email', email).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async findById(id) {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async create({ email, password, name, phone, role }) {
    const existing = await this.findByEmail(email);
    if (existing) throw new Error('Email already registered');
    const passwordHash = await hashPassword(password);
    const isAdmin = role === 'admin';
    const { data, error } = await supabase.from('users').insert([{
      email, password_hash: passwordHash, name, phone: phone || null,
      is_admin: isAdmin
    }]).select().single();
    if (error) throw error;
    // Add computed fields for compatibility
    data.is_seller = role === 'seller';
    return data;
  }

  static async update(id, updates) {
    updates.updated_at = new Date();
    const { data, error } = await supabase.from('users').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  static async listAll() {
    const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  static async count() {
    const { count, error } = await supabase.from('users').select('*', { count: 'exact' });
    if (error) throw error;
    return count;
  }
}

module.exports = User;
