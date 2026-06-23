document.addEventListener('DOMContentLoaded', async () => {
  SellerAuth.init();
  const page = window.location.pathname.split('/').pop().replace('.html', '') || 'index';

  if (page !== 'index' && !SellerAuth.isAuth()) {
    window.location.href = 'index.html';
    return;
  }

  // Highlight active sidebar link
  document.querySelectorAll('.sidebar-nav a').forEach(a => {
    if (a.getAttribute('href') === page + '.html') a.classList.add('active');
  });

  switch (page) {
    case 'index': await initLogin(); break;
    case 'dashboard': await initDashboard(); break;
    case 'products': await initProducts(); break;
    case 'add-product': await initAddProduct(); break;
    case 'edit-product': await initEditProduct(); break;
    case 'orders': await initOrders(); break;
    case 'profile': await initProfile(); break;
  }
});

// ============ LOGIN ============
async function initLogin() {
  if (SellerAuth.isAuth()) { window.location.href = 'dashboard.html'; return; }
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await SellerAuth.login(form.email.value, form.password.value);
      SellerUtils.toast('Welcome back!');
      window.location.href = 'dashboard.html';
    } catch (err) { SellerUtils.toast(err.message, 'error'); }
  });
}

// ============ DASHBOARD ============
async function initDashboard() {
  try {
    const { stats, recentOrders, recentBookings } = await Api.getStats();
    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('stat-orders', stats.totalOrders || 0);
    el('stat-revenue', SellerUtils.formatCurrency(stats.totalRevenue || 0));
    el('stat-bookings', stats.totalBookings || 0);
    el('stat-pending', (stats.pendingOrders || 0) + (stats.pendingBookings || 0));
  } catch {}
}

// ============ PRODUCTS ============
async function initProducts() {
  const tbody = document.getElementById('products-table-body');
  if (!tbody) return;
  try {
    const { products } = await Api.getProducts();
    tbody.innerHTML = products.length ? products.map(p => `
      <tr>
        <td><strong>${SellerUtils.escapeHtml(p.name)}</strong></td>
        <td>${SellerUtils.escapeHtml(p.category || '')}</td>
        <td>${SellerUtils.formatCurrency(p.discount_price || p.price)}</td>
        <td>${p.stock_quantity || 0}</td>
        <td>
          <a href="edit-product.html?id=${p.id}" class="btn btn-sm btn-secondary">Edit</a>
          <button class="btn btn-sm btn-danger" data-delete="${p.id}">Delete</button>
        </td>
      </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;padding:2rem">No products yet</td></tr>';

    tbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this product?')) return;
        try { await Api.deleteProduct(btn.dataset.delete); SellerUtils.toast('Product deleted'); await initProducts(); }
        catch (err) { SellerUtils.toast(err.message, 'error'); }
      });
    });
  } catch { tbody.innerHTML = '<tr><td colspan="5">Error loading products</td></tr>'; }
}

// ============ ADD PRODUCT ============
async function initAddProduct() {
  const form = document.getElementById('product-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Api.createProduct({
        name: form.name.value, description: form.description.value,
        category: form.category.value, price: Number(form.price.value),
        discount_price: form.discount_price.value ? Number(form.discount_price.value) : null,
        stock_quantity: Number(form.stock_quantity.value) || 0,
        image_url: form.image_url.value || null, occasion: form.occasion.value || null
      });
      SellerUtils.toast('Product created!');
      window.location.href = 'products.html';
    } catch (err) { SellerUtils.toast(err.message, 'error'); }
  });
}

// ============ EDIT PRODUCT ============
async function initEditProduct() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const form = document.getElementById('product-form');
  if (!form || !id) return;

  try {
    const { product } = await Api.getProduct(id);
    form.name.value = product.name || '';
    form.description.value = product.description || '';
    form.category.value = product.category || '';
    form.price.value = product.price || '';
    form.discount_price.value = product.discount_price || '';
    form.stock_quantity.value = product.stock_quantity || 0;
    form.image_url.value = product.image_url || '';
    form.occasion.value = product.occasion || '';
  } catch { SellerUtils.toast('Product not found', 'error'); }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Api.updateProduct(id, {
        name: form.name.value, description: form.description.value,
        category: form.category.value, price: Number(form.price.value),
        discount_price: form.discount_price.value ? Number(form.discount_price.value) : null,
        stock_quantity: Number(form.stock_quantity.value) || 0,
        image_url: form.image_url.value || null, occasion: form.occasion.value || null
      });
      SellerUtils.toast('Product updated!');
      window.location.href = 'products.html';
    } catch (err) { SellerUtils.toast(err.message, 'error'); }
  });
}

// ============ ORDERS ============
async function initOrders() {
  const tbody = document.getElementById('orders-table-body');
  if (!tbody) return;
  try {
    const { orders } = await Api.getOrders();
    tbody.innerHTML = orders.length ? orders.map(o => `
      <tr>
        <td><strong>#${o.id.slice(0, 8).toUpperCase()}</strong></td>
        <td>${SellerUtils.escapeHtml(o.customer_name)}</td>
        <td>${SellerUtils.formatCurrency(o.total_price)}</td>
        <td><span class="badge badge-${o.status.toLowerCase().replace(/\s/g, '-')}">${o.status}</span></td>
        <td>${SellerUtils.formatDate(o.delivery_date)}</td>
        <td>
          <select class="order-status-select" data-id="${o.id}" style="padding:0.3rem;border:1px solid var(--border);border-radius:6px;font-size:0.8rem">
            <option value="New"${o.status==='New'?' selected':''}>New</option>
            <option value="Paid"${o.status==='Paid'?' selected':''}>Paid</option>
            <option value="Preparing"${o.status==='Preparing'?' selected':''}>Preparing</option>
            <option value="Ready"${o.status==='Ready'?' selected':''}>Ready</option>
            <option value="Out for Delivery"${o.status==='Out for Delivery'?' selected':''}>Out for Delivery</option>
            <option value="Delivered"${o.status==='Delivered'?' selected':''}>Delivered</option>
            <option value="Cancelled"${o.status==='Cancelled'?' selected':''}>Cancelled</option>
          </select>
        </td>
      </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;padding:2rem">No orders</td></tr>';

    tbody.querySelectorAll('.order-status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        try {
          await Api.updateOrderStatus(sel.dataset.id, sel.value);
          SellerUtils.toast('Order status updated');
        } catch (err) { SellerUtils.toast(err.message, 'error'); }
      });
    });
  } catch { tbody.innerHTML = '<tr><td colspan="6">Error loading orders</td></tr>'; }
}

// ============ PROFILE ============
async function initProfile() {
  const user = SellerAuth.getUser();
  if (!user) return;
  const nameEl = document.getElementById('profile-name');
  const emailEl = document.getElementById('profile-email');
  if (nameEl) nameEl.value = user.name || '';
  if (emailEl) emailEl.value = user.email || '';
}
