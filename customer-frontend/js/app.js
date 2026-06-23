document.addEventListener('DOMContentLoaded', async () => {
  Auth.init();
  await Cart.load();
  Cart.updateUI();
  updateHeader();

  const page = Utils.currentPage();
  await initPage(page);
});

function updateHeader() {
  const user = Auth.getUser();
  const accountMenu = document.querySelector('.account-menu');
  if (!accountMenu) return;

  if (user) {
    accountMenu.innerHTML = `
      <div class="account-user"><strong>${Utils.escapeHtml(user.name || user.email)}</strong></div>
      <a href="${Utils.pageUrl('account.html')}">My Account</a>
      <a href="${Utils.pageUrl('orders.html')}">My Orders</a>
      <a href="${Utils.pageUrl('wishlist.html')}">Wishlist</a>
      <div class="dropdown-divider"></div>
      <a href="#" id="signout-btn">Sign Out</a>
    `;
    const signoutBtn = document.getElementById('signout-btn');
    if (signoutBtn) signoutBtn.addEventListener('click', (e) => { e.preventDefault(); Auth.logout(); Utils.navigate('index.html'); });
    // Toggle dropdown on click for mobile
    const toggle = accountMenu.previousElementSibling;
    if (toggle) {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        accountMenu.classList.toggle('active');
      });
    }
  } else {
    accountMenu.innerHTML = `
      <a href="${Utils.pageUrl('signin.html')}">Sign In</a>
      <a href="${Utils.pageUrl('register.html')}">Create Account</a>
    `;
    const toggle = accountMenu.previousElementSibling;
    if (toggle) {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        accountMenu.classList.toggle('active');
      });
    }
  }

  // Mobile nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('active'));
  }
}

async function initPage(page) {
  switch (page) {
    case 'index': await initHome(); break;
    case 'products': await initProducts(); break;
    case 'product-detail': await initProductDetail(); break;
    case 'cart': await initCart(); break;
    case 'checkout': await initCheckout(); break;
    case 'orders': await initOrders(); break;
    case 'order-detail': await initOrderDetail(); break;
    case 'account': await initAccount(); break;
    case 'signin': await initSignIn(); break;
    case 'register': await initRegister(); break;
    case 'booking': await initBooking(); break;
    case 'wishlist': await initWishlist(); break;
    default:
      if (document.querySelector('.product-grid')) await initProducts();
      break;
  }
}

// ============ HOME PAGE ============
async function initHome() {
  // Load featured products
  try {
    const { products } = await Api.getProducts({ limit: 8 });
    const grid = document.getElementById('featured-products');
    if (grid && products.length) {
      grid.innerHTML = products.map(p => productCard(p)).join('');
    }
  } catch {}
}

function productCard(p) {
  const price = p.discount_price || p.price;
  const origPrice = p.discount_price ? `<span class="orig-price">${Utils.formatCurrency(p.price)}</span>` : '';
  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img">
        <img src="${p.image_url || 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=600'}" alt="${Utils.escapeHtml(p.name)}" loading="lazy">
        <button class="btn-wishlist" data-id="${p.id}" title="Add to wishlist">♡</button>
      </div>
      <div class="product-info">
        <h3>${Utils.escapeHtml(p.name)}</h3>
        <p class="product-category">${Utils.escapeHtml(p.category || '')}</p>
        <div class="product-price">${Utils.formatCurrency(price)} ${origPrice}</div>
        <button class="btn btn-primary btn-add-cart" data-id="${p.id}">Add to Cart</button>
      </div>
    </div>`;
}

// ============ PRODUCTS PAGE ============
async function initProducts() {
  const grid = document.querySelector('.product-grid');
  if (!grid) return;

  const params = {};
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('category')) params.category = urlParams.get('category');
  if (urlParams.get('search')) params.search = urlParams.get('search');

  try {
    const { products } = await Api.getProducts(params);
    grid.innerHTML = products.length ? products.map(p => productCard(p)).join('') : '<div class="empty-state"><p>No products found</p></div>';
  } catch { grid.innerHTML = '<div class="empty-state"><p>Error loading products</p></div>'; }

  // Search
  const searchForm = document.getElementById('search-form');
  if (searchForm) searchForm.addEventListener('submit', (e) => { e.preventDefault(); Utils.navigate(`products.html?search=${encodeURIComponent(searchForm.search.value)}`); });

  // Category filter
  const catSelect = document.getElementById('filter-category');
  if (catSelect) catSelect.addEventListener('change', () => { Utils.navigate(`products.html?category=${catSelect.value}`); });
}

// ============ PRODUCT DETAIL ============
async function initProductDetail() {
  const id = Router.getParam('id');
  const container = document.getElementById('product-detail');
  if (!container || !id) return;

  try {
    const { product } = await Api.getProduct(id);
    container.innerHTML = `
      <div class="product-detail">
        <div class="product-detail-img">
          <img src="${product.image_url || 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=800'}" alt="${Utils.escapeHtml(product.name)}">
        </div>
        <div class="product-detail-info">
          <span class="eyebrow">${Utils.escapeHtml(product.category || '')}</span>
          <h1>${Utils.escapeHtml(product.name)}</h1>
          <div class="price">${Utils.formatCurrency(product.discount_price || product.price)} ${product.discount_price ? `<span class="orig-price">${Utils.formatCurrency(product.price)}</span>` : ''}</div>
          <p class="description">${Utils.escapeHtml(product.description || '')}</p>
          <div class="product-actions">
            <div class="qty-selector">
              <button class="btn-qty" data-action="dec">−</button>
              <input type="number" id="qty-input" value="1" min="1">
              <button class="btn-qty" data-action="inc">+</button>
            </div>
            <button class="btn btn-primary btn-lg" id="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
            <button class="btn btn-outline btn-wishlist-detail" data-id="${product.id}">♡ Wishlist</button>
          </div>
        </div>
      </div>
      <div id="reviews-section"></div>`;

    // Load reviews
    try {
      const { reviews } = await Api.getReviews(product.id);
      const revSection = document.getElementById('reviews-section');
      if (revSection) {
        revSection.innerHTML = `<h2>Reviews</h2>${reviews.length ? reviews.map(r => `<div class="review"><strong>${Utils.escapeHtml(r.user?.name || 'Customer')}</strong> <span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span><p>${Utils.escapeHtml(r.review_text || '')}</p></div>`).join('') : '<p>No reviews yet.</p>'}`;
      }
    } catch {}
  } catch { container.innerHTML = '<p>Product not found</p>'; }
}

// ============ CART PAGE ============
async function initCart() {
  if (Auth.isAuth()) await Cart.load();
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const emptyEl = document.getElementById('cart-empty');
  const items = Cart.getItems();

  if (!container) return;
  if (!items.length) {
    if (emptyEl) emptyEl.style.display = 'block';
    container.innerHTML = '';
    const subtotalEl = document.getElementById('cart-subtotal');
    const deliveryEl = document.getElementById('cart-delivery');
    const totalEl = document.getElementById('cart-total');
    if (subtotalEl) subtotalEl.textContent = Utils.formatCurrency(0);
    if (deliveryEl) deliveryEl.textContent = Utils.formatCurrency(0);
    if (totalEl) totalEl.textContent = Utils.formatCurrency(0);
    return;
  }
  if (emptyEl) emptyEl.style.display = 'none';

  container.innerHTML = items.map(item => {
    const p = item.product || {};
    const price = p.discount_price || p.price || 0;
    return `
      <div class="cart-item">
        <img src="${p.image_url || 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=200'}" alt="${Utils.escapeHtml(p.name || 'Product')}">
        <div class="cart-item-info">
          <h4>${Utils.escapeHtml(p.name || 'Product')}</h4>
          <p>${Utils.formatCurrency(price)}</p>
        </div>
        <div class="cart-item-qty">
          <button class="btn-qty-sm" data-action="dec" data-id="${item.id || item.product_id}">−</button>
          <span>${item.quantity || 1}</span>
          <button class="btn-qty-sm" data-action="inc" data-id="${item.id || item.product_id}">+</button>
        </div>
        <div class="cart-item-total">${Utils.formatCurrency(price * (item.quantity || 1))}</div>
        <button class="btn-remove" data-id="${item.id || item.product_id}">✕</button>
      </div>`;
  }).join('');

  const subtotalEl = document.getElementById('cart-subtotal');
  const deliveryEl = document.getElementById('cart-delivery');
  const totalEl = document.getElementById('cart-total');
  if (subtotalEl) subtotalEl.textContent = Utils.formatCurrency(Cart.total());
  if (deliveryEl) deliveryEl.textContent = Utils.formatCurrency(Cart.deliveryCharge());
  if (totalEl) totalEl.textContent = Utils.formatCurrency(Cart.grandTotal());
}

// ============ CHECKOUT PAGE ============
async function initCheckout() {
  if (!Auth.isAuth()) { Utils.navigate('signin.html'); return; }
  await Cart.load();

  const form = document.getElementById('checkout-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const items = Cart.getItems().map(i => ({
      product_id: i.product_id, product_name: i.product?.name,
      price: i.product?.discount_price || i.product?.price, quantity: i.quantity
    }));
    try {
      await Api.createOrder({
        customer_name: form.name.value, customer_email: form.email.value,
        customer_phone: form.phone.value, delivery_address: form.address.value,
        delivery_city: form.city.value, delivery_date: form.date.value,
        special_instructions: form.notes.value, payment_method: form.payment.value, items
      });
      await Cart.clear();
      Utils.toast('Order placed successfully!');
      Utils.navigate('orders.html');
    } catch (err) { Utils.toast(err.message, 'error'); }
  });
}

// ============ ORDERS PAGE ============
async function initOrders() {
  if (Router.redirectIfNotAuth()) return;
  const container = document.getElementById('orders-list');
  if (!container) return;

  try {
    const { orders } = await Api.getMyOrders();
    container.innerHTML = orders.length ? orders.map(o => `
      <div class="order-card">
        <div class="order-header">
          <strong>Order #${o.id.slice(0, 8).toUpperCase()}</strong>
          <span class="badge badge-${o.status.toLowerCase().replace(/\s/g, '-')}">${o.status}</span>
        </div>
        <div class="order-body">
          <p>${Utils.formatCurrency(o.total_price)}</p>
          <p>${o.delivery_date}</p>
          <a href="order-detail.html?id=${o.id}" class="btn btn-sm">View Details</a>
        </div>
      </div>`).join('') : '<p>No orders yet.</p>';
  } catch { container.innerHTML = '<p>Error loading orders</p>'; }
}

// ============ ORDER DETAIL ============
async function initOrderDetail() {
  const id = Router.getParam('id');
  const container = document.getElementById('order-detail');
  if (!container || !id) return;

  try {
    const { order } = await Api.getOrder(id);
    const items = order.order_items || [];
    container.innerHTML = `
      <div class="order-detail">
        <h1>Order #${order.id.slice(0, 8).toUpperCase()}</h1>
        <div class="order-status-badge badge badge-${order.status.toLowerCase().replace(/\s/g, '-')}">${order.status}</div>
        <div class="order-section">
          <h3>Delivery Details</h3>
          <p><strong>${Utils.escapeHtml(order.customer_name)}</strong></p>
          <p>${Utils.escapeHtml(order.delivery_address)}</p>
          <p>${Utils.escapeHtml(order.delivery_city)} | ${order.delivery_date}</p>
          <p>${Utils.escapeHtml(order.customer_phone)}</p>
        </div>
        <div class="order-section">
          <h3>Items</h3>
          ${items.map(i => `<div class="order-item-row"><span>${Utils.escapeHtml(i.product_name)} × ${i.quantity}</span><span>${Utils.formatCurrency(i.price * i.quantity)}</span></div>`).join('')}
          <div class="order-total"><strong>Total: ${Utils.formatCurrency(order.total_price)}</strong></div>
        </div>
      </div>`;
  } catch { container.innerHTML = '<p>Order not found</p>'; }
}

// ============ ACCOUNT PAGE ============
async function initAccount() {
  if (Router.redirectIfNotAuth()) return;
  const user = Auth.getUser();
  if (!user) return;

  const nameEl = document.getElementById('account-name');
  const emailEl = document.getElementById('account-email');
  if (nameEl) nameEl.value = user.name || '';
  if (emailEl) emailEl.value = user.email || '';

  const form = document.getElementById('account-form');
  if (form) {
    nameEl.disabled = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await Api.updateProfile({ name: nameEl.value, phone: user.phone });
        const { user: updated } = await Api.me();
        localStorage.setItem('bloom_user', JSON.stringify(updated));
        Utils.toast('Profile updated!');
      } catch (err) { Utils.toast(err.message, 'error'); }
    });
  }
}

// ============ SIGN IN ============
async function initSignIn() {
  if (Router.redirectIfAuth()) return;
  const form = document.getElementById('signin-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Auth.login(form.email.value, form.password.value, 'user');
      Utils.toast('Welcome back!');
      Utils.navigate('index.html');
    } catch (err) { Utils.toast(err.message, 'error'); }
  });
}

// ============ REGISTER ============
async function initRegister() {
  if (Router.redirectIfAuth()) return;
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.password.value !== form.confirm.value) { Utils.toast('Passwords do not match', 'error'); return; }
    try {
      await Auth.register(form.name.value, form.email.value, form.password.value);
      Utils.toast('Account created!');
      Utils.navigate('index.html');
    } catch (err) { Utils.toast(err.message, 'error'); }
  });
}

// ============ BOOKING ============
async function initBooking() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Api.createBooking({
        name: form.name.value, email: form.email.value, phone: form.phone.value,
        service: form.service.value, event_date: form.date.value,
        event_type: form.event_type.value, guest_count: form.guest_count.value,
        budget_range: form.budget.value, details: form.details.value
      });
      Utils.toast('Booking request submitted!');
      form.reset();
    } catch (err) { Utils.toast(err.message, 'error'); }
  });
}

// ============ WISHLIST ============
async function initWishlist() {
  if (Router.redirectIfNotAuth()) return;
  const container = document.getElementById('wishlist-grid');
  if (!container) return;

  try {
    const { items } = await Api.getWishlist();
    container.innerHTML = items.length ? items.map(w => productCard(w.product)).join('') : '<p>Your wishlist is empty</p>';
  } catch { container.innerHTML = '<p>Error loading wishlist</p>'; }
}

// ============ GLOBAL EVENT DELEGATION ============
document.addEventListener('click', async (e) => {
  // Add to cart
  const addBtn = e.target.closest('.btn-add-cart');
  if (addBtn) {
    await Cart.add(addBtn.dataset.id);
    Cart.updateUI();
    Utils.toast('Added to cart!');
  }

  // Wishlist toggle
  const wishBtn = e.target.closest('.btn-wishlist, .btn-wishlist-detail');
  if (wishBtn) {
    if (!Auth.isAuth()) { Utils.toast('Please sign in to add to wishlist', 'error'); return; }
    try {
      await Api.addToWishlist(wishBtn.dataset.id);
      Utils.toast('Added to wishlist!');
    } catch (err) { Utils.toast(err.message, 'error'); }
  }

  // Cart quantity
  const qtyBtn = e.target.closest('.btn-qty-sm');
  if (qtyBtn) {
    const itemId = qtyBtn.dataset.id;
    const item = Cart.getItems().find(i => String(i.id || i.product_id) === String(itemId));
    if (item) {
      const newQty = qtyBtn.dataset.action === 'inc' ? item.quantity + 1 : Math.max(1, item.quantity - 1);
      await Cart.update(itemId, newQty);
      renderCart();
    }
  }

  // Remove from cart
  const removeBtn = e.target.closest('.btn-remove');
  if (removeBtn) {
    await Cart.remove(removeBtn.dataset.id);
    renderCart();
  }

  // Product card click → detail page
  const card = e.target.closest('.product-card');
  if (card && card.dataset.id && !e.target.closest('button')) {
    Utils.navigate(`product-detail.html?id=${card.dataset.id}`);
  }

  // Add to cart from product detail
  const detailAddBtn = e.target.closest('#add-to-cart-btn');
  if (detailAddBtn) {
    const qty = parseInt(document.getElementById('qty-input')?.value || 1);
    for (let i = 0; i < qty; i++) await Cart.add(detailAddBtn.dataset.id);
    Cart.updateUI();
    Utils.toast('Added to cart!');
  }

  // Quantity +/- on product detail
  const qtyDetailBtn = e.target.closest('.btn-qty');
  if (qtyDetailBtn) {
    const input = document.getElementById('qty-input');
    if (input) {
      let val = parseInt(input.value) || 1;
      if (qtyDetailBtn.dataset.action === 'inc') val++; else val = Math.max(1, val - 1);
      input.value = val;
    }
  }
});
