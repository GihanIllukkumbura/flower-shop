const { supabase, supabaseAdmin } = require('../config/supabase');
const { generateId } = require('../utils/helpers');

function writeClientOrThrow() {
  if (!process.env.SUPABASE_SERVICE_KEY) {
    throw new Error('Supabase service key missing: set SUPABASE_SERVICE_KEY in backend/.env to allow server-side writes (bypassing RLS).');
  }
  return supabaseAdmin;
}

class Order {
  static async create(orderData) {
    const client = writeClientOrThrow();
    const { customer_id, customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_date, delivery_time, special_instructions, total_price, payment_method, status, payment_status, items } = orderData;
    const { data: order, error } = await client.from('orders').insert([{
      id: generateId(), customer_id, customer_name, customer_email, customer_phone,
      delivery_address, delivery_city, delivery_date, delivery_time: delivery_time || null,
      special_instructions: special_instructions || null, total_price,
      status: status || 'New', payment_status: payment_status || 'Pending',
      payment_method: payment_method || null
    }]).select().single();
    if (error) throw error;
    if (items && items.length > 0) {
      const orderItems = items.map(item => ({
        id: generateId(), order_id: order.id, product_id: item.product_id || null,
        product_name: item.product_name, quantity: item.quantity || 1, price: item.price
      }));
      await client.from('order_items').insert(orderItems);
    }
    return order;
  }

  static async findById(id) {
    const { data, error } = await supabase.from('orders').select('*, order_items:order_items(*)').eq('id', id).single();
    if (error) throw error;
    return data;
  }

  static async findByCustomerId(customerId) {
    const { data, error } = await supabase.from('orders').select('*, order_items:order_items(*)').eq('customer_id', customerId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  static async findAll(filters = {}) {
    let query = supabase.from('orders').select('*, order_items:order_items(*)');
    if (filters.status) query = query.eq('status', filters.status);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  static async updateStatus(id, status) {
    const client = writeClientOrThrow();
    const { data, error } = await client.from('orders').update({ status, updated_at: new Date() }).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
}

module.exports = Order;
