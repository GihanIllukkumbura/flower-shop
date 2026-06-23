const Api = (() => {
  const BASE = '/api';
  const getToken = () => localStorage.getItem('bloom_token');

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
    // Auth
    register: (name, email, password) => req('POST', '/auth/register', { name, email, password }),
    login: (email, password, accountType = 'user') => req('POST', '/auth/login', { email, password, accountType }),
    me: () => req('GET', '/auth/me'),
    updateProfile: (data) => req('PUT', '/auth/profile', data),
    logout: () => req('POST', '/auth/logout'),

    // Products
    getProducts: (params = {}) => { const qs = new URLSearchParams(params).toString(); return req('GET', `/products${qs ? '?' + qs : ''}`); },
    getProduct: (id) => req('GET', `/products/${id}`),
    getCategories: () => req('GET', '/products/categories'),

    // Cart
    getCart: () => req('GET', '/cart'),
    addToCart: (productId, quantity = 1) => req('POST', '/cart', { product_id: productId, quantity }),
    updateCartItem: (itemId, quantity) => req('PUT', `/cart/${itemId}`, { quantity }),
    removeFromCart: (itemId) => req('DELETE', `/cart/${itemId}`),
    clearCart: () => req('DELETE', '/cart'),

    // Orders
    createOrder: (data) => req('POST', '/orders', data),
    getMyOrders: () => req('GET', '/orders/my-orders'),
    getOrder: (id) => req('GET', `/orders/${id}`),

    // Public orders (guest checkout)
    createPublicOrder: (data) => req('POST', '/public/orders', data),

    // Bookings
    createBooking: (data) => req('POST', '/bookings', data),
    getMyBookings: () => req('GET', '/bookings/my-bookings'),

    // Reviews
    getReviews: (productId) => req('GET', `/reviews/product/${productId}`),
    createReview: (data) => req('POST', '/reviews', data),

    // Wishlist
    getWishlist: () => req('GET', '/wishlist'),
    addToWishlist: (productId) => req('POST', '/wishlist', { product_id: productId }),
    removeFromWishlist: (productId) => req('DELETE', `/wishlist/${productId}`),
  };
})();
