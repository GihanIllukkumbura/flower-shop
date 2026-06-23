const Api = (() => {
  const BASE = '/api';
  const getToken = () => localStorage.getItem('seller_token');

  async function req(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${BASE}${path}`, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  return {
    login: (email, password) => req('POST', '/auth/login', { email, password, accountType: 'seller' }),
    me: () => req('GET', '/auth/me'),
    getStats: () => req('GET', '/seller/dashboard'),

    // Products
    getProducts: (params = {}) => { const qs = new URLSearchParams(params).toString(); return req('GET', `/products${qs ? '?' + qs : ''}`); },
    getProduct: (id) => req('GET', `/products/${id}`),
    createProduct: (data) => req('POST', '/products', data),
    updateProduct: (id, data) => req('PUT', `/products/${id}`, data),
    deleteProduct: (id) => req('DELETE', `/products/${id}`),

    // Orders
    getOrders: () => req('GET', '/orders'),
    updateOrderStatus: (id, status) => req('PUT', `/orders/${id}/status`, { status }),

    // Bookings
    getBookings: () => req('GET', '/bookings'),
    updateBooking: (id, data) => req('PUT', `/bookings/${id}`, data),
  };
})();
