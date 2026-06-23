const Utils = (() => {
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

  function pageUrl(page) {
    const inPages = window.location.pathname.includes('/pages/');
    const isHtml = typeof page === 'string' && page.toLowerCase().endsWith('.html');
    const isAlreadyPathed = typeof page === 'string' && page.includes('/');

    let normalized = page;
    // Customer pages live under /pages/* (except index.html at root)
    if (isHtml && !isAlreadyPathed && page.toLowerCase() !== 'index.html') {
      normalized = `pages/${page}`;
    }

    return inPages ? '../' + normalized : normalized;
  }

  function currentPage() {
    const p = window.location.pathname.split('/').pop().toLowerCase();
    return p.endsWith('.html') ? p.replace('.html', '') : (p || 'index');
  }

  function navigate(page) { window.location.href = pageUrl(page); }

  function getParam(name) { return new URLSearchParams(window.location.search).get(name); }

  return { toast, formatCurrency, escapeHtml, pageUrl, currentPage, navigate, getParam };
})();
