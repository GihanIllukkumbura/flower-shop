const AdminApi = (() => {
  const BASE = '/api';
  const getToken = () => localStorage.getItem('admin_token');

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
    login: (email, password) => req('POST', '/auth/login', { email, password, accountType: 'admin' }),
    me: () => req('GET', '/auth/me'),

    // Dashboard
    getDashboard: () => req('GET', '/admin/dashboard'),

    // Users
    getUsers: () => req('GET', '/admin/users'),
    updateUserRole: (id, role) => req('PUT', `/admin/users/${id}/role`, { role }),
    getSellers: () => req('GET', '/admin/sellers'),
    approveSeller: (id) => req('PUT', `/admin/sellers/${id}/approve`),

    // Products
    getProducts: (params = {}) => { const qs = new URLSearchParams(params).toString(); return req('GET', `/products${qs ? '?' + qs : ''}`); },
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
