const { supabase, supabaseAdmin } = require('../config/supabase');
const { generateId } = require('../utils/helpers');

function writeClientOrThrow() {
  if (!process.env.SUPABASE_SERVICE_KEY) {
    throw new Error('Supabase secret key missing: set SUPABASE_SECRET_KEY (sb_secret_...) or SUPABASE_SERVICE_KEY in backend/.env to allow server-side writes (bypassing RLS).');
  }
  return supabaseAdmin;
}

class Booking {
  static async create(data) {
    const client = writeClientOrThrow();
    const payload = {
      id: generateId(), name: data.name, email: data.email,
      phone: data.phone, service: data.service, event_date: data.event_date,
      event_time: data.event_time || null, event_type: data.event_type || null,
      guest_count: data.guest_count || null, budget_range: data.budget_range || null,
      details: data.details || null, status: 'New'
    };
    // Only include user_id if column exists
    if (data.user_id) payload.user_id = data.user_id;
    const { data: booking, error } = await client.from('bookings').insert([payload]).select().single();
    if (error) throw error;
    return booking;
  }

  static async findById(id) {
    const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async findByUserId(userId) {
    const { data, error } = await supabase.from('bookings').select('*').eq('user_id', userId).order('event_date', { ascending: false });
    if (error) throw error;
    return data;
  }

  static async findAll(filters = {}) {
    let query = supabase.from('bookings').select('*');
    if (filters.status) query = query.eq('status', filters.status);
    const { data, error } = await query.order('event_date', { ascending: true });
    if (error) throw error;
    return data;
  }

  static async update(id, updates) {
    const client = writeClientOrThrow();
    updates.updated_at = new Date();
    const { data, error } = await client.from('bookings').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
}

module.exports = Booking;
