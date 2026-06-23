const SellerUtils = (() => {
  function toast(msg, type = 'info') {
    let c = document.getElementById('toast-container');
    if (!c) { c = document.createElement('div'); c.id = 'toast-container'; document.body.appendChild(c); }
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; }, 3000);
    setTimeout(() => { el.remove(); }, 3500);
  }

  function formatCurrency(n) { return `LKR ${Number(n || 0).toLocaleString()}`; }
  function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function formatDate(d) { return d ? new Date(d).toLocaleDateString() : 'N/A'; }

  return { toast, formatCurrency, escapeHtml, formatDate };
})();
