document.addEventListener('DOMContentLoaded', async () => {
  AdminAuth.init();
  const page = window.location.pathname.split('/').pop().replace('.html', '') || 'login';

  if (page !== 'login' && !AdminAuth.isAuth()) {
    window.location.href = 'login.html';
    return;
  }

  document.querySelectorAll('.sidebar-nav a').forEach(a => {
    if (a.getAttribute('href') === page + '.html') a.classList.add('active');
  });

  switch (page) {
    case 'login': await initLogin(); break;
    case 'dashboard': await initDashboard(); break;
    case 'products': await initProducts(); break;
    case 'orders': await initOrders(); break;
    case 'bookings': await initBookings(); break;
    case 'users': await initUsers(); break;
    case 'sellers': await initSellers(); break;
  }
});

async function initLogin() {
  if (AdminAuth.isAuth()) { window.location.href = 'dashboard.html'; return; }
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await AdminAuth.login(form.email.value, form.password.value);
      AdminUtils.toast('Welcome, Admin!');
      window.location.href = 'dashboard.html';
    } catch (err) { AdminUtils.toast(err.message, 'error'); }
  });
}

async function initDashboard() {
  try {
    const { stats } = await AdminApi.getDashboard();
    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('stat-users', stats.totalUsers);
    el('stat-orders', stats.totalOrders);
    el('stat-revenue', AdminUtils.formatCurrency(stats.totalRevenue));
    el('stat-bookings', stats.totalBookings);
    el('stat-products', stats.totalProducts);
    el('stat-pending', stats.pendingOrders + stats.pendingBookings);
  } catch {}
}

async function initProducts() {
  const tbody = document.getElementById('products-table-body');
  if (!tbody) return;
  try {
    const { products } = await AdminApi.getProducts();
    tbody.innerHTML = products.length ? products.map(p => `
      <tr>
        <td><strong>${AdminUtils.escapeHtml(p.name)}</strong></td>
        <td>${AdminUtils.escapeHtml(p.category || '')}</td>
        <td>${AdminUtils.formatCurrency(p.discount_price || p.price)}</td>
        <td>${p.stock_quantity || 0}</td>
        <td><button class="btn btn-sm btn-danger" data-delete="${p.id}">Delete</button></td>
      </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;padding:2rem">No products</td></tr>';
    tbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete?')) return;
        try { await AdminApi.deleteProduct(btn.dataset.delete); AdminUtils.toast('Deleted'); await initProducts(); }
        catch (err) { AdminUtils.toast(err.message, 'error'); }
      });
    });
  } catch {}
}

async function initOrders() {
  const tbody = document.getElementById('orders-table-body');
  if (!tbody) return;
  try {
    const { orders } = await AdminApi.getOrders();
    tbody.innerHTML = orders.length ? orders.map(o => `
      <tr>
        <td><strong>#${o.id.slice(0, 8).toUpperCase()}</strong></td>
        <td>${AdminUtils.escapeHtml(o.customer_name)}</td>
        <td>${AdminUtils.formatCurrency(o.total_price)}</td>
        <td><span class="badge badge-${o.status.toLowerCase().replace(/\s/g, '-')}">${o.status}</span></td>
        <td>${AdminUtils.formatDate(o.delivery_date)}</td>
        <td>
          <select class="order-status-select" data-id="${o.id}" style="padding:0.3rem;border:1px solid var(--border);border-radius:6px;font-size:0.78rem">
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
        try { await AdminApi.updateOrderStatus(sel.dataset.id, sel.value); AdminUtils.toast('Updated'); }
        catch (err) { AdminUtils.toast(err.message, 'error'); }
      });
    });
  } catch {}
}

async function initBookings() {
  const tbody = document.getElementById('bookings-table-body');
  if (!tbody) return;
  try {
    const { bookings } = await AdminApi.getBookings();
    tbody.innerHTML = bookings.length ? bookings.map(b => `
      <tr>
        <td>${AdminUtils.escapeHtml(b.name)}</td>
        <td>${AdminUtils.escapeHtml(b.service)}</td>
        <td>${AdminUtils.formatDate(b.event_date)}</td>
        <td><span class="badge badge-${b.status.toLowerCase()}">${b.status}</span></td>
        <td>
          <select class="booking-status-select" data-id="${b.id}" style="padding:0.3rem;border:1px solid var(--border);border-radius:6px;font-size:0.78rem">
            <option value="New"${b.status==='New'?' selected':''}>New</option>
            <option value="Contacted"${b.status==='Contacted'?' selected':''}>Contacted</option>
            <option value="Confirmed"${b.status==='Confirmed'?' selected':''}>Confirmed</option>
            <option value="Completed"${b.status==='Completed'?' selected':''}>Completed</option>
          </select>
        </td>
      </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;padding:2rem">No bookings</td></tr>';
    tbody.querySelectorAll('.booking-status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        try { await AdminApi.updateBooking(sel.dataset.id, { status: sel.value }); AdminUtils.toast('Updated'); }
        catch (err) { AdminUtils.toast(err.message, 'error'); }
      });
    });
  } catch {}
}

async function initUsers() {
  const tbody = document.getElementById('users-table-body');
  if (!tbody) return;
  try {
    const { users } = await AdminApi.getUsers();
    tbody.innerHTML = users.length ? users.map(u => `
      <tr>
        <td>${AdminUtils.escapeHtml(u.name)}</td>
        <td>${AdminUtils.escapeHtml(u.email)}</td>
        <td>${u.is_admin ? '<span class="badge badge-paid">Admin</span>' : u.is_seller ? '<span class="badge badge-new">Seller</span>' : '<span class="badge">User</span>'}</td>
        <td>${AdminUtils.formatDate(u.created_at)}</td>
        <td>
          <select class="role-select" data-id="${u.id}" style="padding:0.3rem;border:1px solid var(--border);border-radius:6px;font-size:0.78rem">
            <option value="user"${!u.is_seller&&!u.is_admin?' selected':''}>User</option>
            <option value="seller"${u.is_seller?' selected':''}>Seller</option>
            <option value="admin"${u.is_admin?' selected':''}>Admin</option>
          </select>
        </td>
      </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;padding:2rem">No users</td></tr>';
    tbody.querySelectorAll('.role-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        try {
          await AdminApi.updateUserRole(sel.dataset.id, sel.value);
          AdminUtils.toast('Role updated');
          await initUsers();
        }
        catch (err) { AdminUtils.toast(err.message, 'error'); }
      });
    });
  } catch {}
}

async function initSellers() {
  const tbody = document.getElementById('sellers-table-body');
  if (!tbody) return;
  try {
    const { sellers } = await AdminApi.getSellers();
    tbody.innerHTML = sellers.length ? sellers.map(s => `
      <tr>
        <td>${AdminUtils.escapeHtml(s.name)}</td>
        <td>${AdminUtils.escapeHtml(s.email)}</td>
        <td><span class="badge">${s.seller_approval_status || 'pending'}</span></td>
        <td>${s.seller_approval_status !== 'approved' ? `<button class="btn btn-sm btn-primary" data-approve="${s.id}">Approve</button>` : '<span class="badge badge-paid">Approved</span>'}</td>
      </tr>`).join('') : '<tr><td colspan="4" style="text-align:center;padding:2rem">No sellers</td></tr>';
    tbody.querySelectorAll('[data-approve]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try { await AdminApi.approveSeller(btn.dataset.approve); AdminUtils.toast('Seller approved'); await initSellers(); }
        catch (err) { AdminUtils.toast(err.message, 'error'); }
      });
    });
  } catch {}
}
