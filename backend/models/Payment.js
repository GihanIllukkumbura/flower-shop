const { supabase } = require('../config/supabase');
const { generateId } = require('../utils/helpers');

class Payment {
  static async create(data) {
    const { data: payment, error } = await supabase.from('payments').insert([{
      id: generateId(), order_id: data.order_id, user_id: data.user_id || null,
      amount: data.amount, currency: data.currency || 'LKR',
      payment_method: data.payment_method, transaction_id: data.transaction_id || null,
      status: data.status || 'Pending'
    }]).select().single();
    if (error) throw error;
    return payment;
  }

  static async findByOrderId(orderId) {
    const { data, error } = await supabase.from('payments').select('*').eq('order_id', orderId);
    if (error) throw error;
    return data;
  }
}

module.exports = Payment;
