const Cart = (() => {
  let _items = [];
  let _loaded = false;

  async function load() {
    if (!Auth.isAuth()) { _items = JSON.parse(localStorage.getItem('bloom_cart') || '[]'); return; }
    try {
      const data = await Api.getCart();
      _items = data.items || [];
    } catch { _items = []; }
    _loaded = true;
  }

  function getItems() { return _items; }
  function count() { return _items.reduce((s, i) => s + (i.quantity || 1), 0); }
  function total() { return _items.reduce((s, i) => s + (Number(i.product?.discount_price || i.product?.price || 0) * (i.quantity || 1)), 0); }
  function deliveryCharge() { return _items.length > 0 ? 750 : 0; }
  function grandTotal() { return total() + deliveryCharge(); }

  async function add(productId) {
    if (Auth.isAuth()) {
      try { await Api.addToCart(productId); await load(); return; } catch {}
    }
    const existing = _items.find(i => String(i.product_id) === String(productId));
    if (existing) { existing.quantity++; }
    else { _items.push({ product_id: productId, quantity: 1 }); }
    saveLocal();
  }

  async function update(itemId, quantity) {
    if (Auth.isAuth()) {
      try { await Api.updateCartItem(itemId, quantity); await load(); return; } catch {}
    }
    const item = _items.find(i => String(i.id || i.product_id) === String(itemId));
    if (item) item.quantity = quantity;
    saveLocal();
  }

  async function remove(itemId) {
    if (Auth.isAuth()) {
      try { await Api.removeFromCart(itemId); await load(); return; } catch {}
    }
    _items = _items.filter(i => String(i.id || i.product_id) !== String(itemId));
    saveLocal();
  }

  async function clear() {
    if (Auth.isAuth()) { try { await Api.clearCart(); } catch {} }
    _items = [];
    saveLocal();
  }

  function saveLocal() { localStorage.setItem('bloom_cart', JSON.stringify(_items)); }

  function updateUI() {
    document.querySelectorAll('.cart-count').forEach(el => { el.textContent = count(); });
  }

  return { load, getItems, count, total, deliveryCharge, grandTotal, add, update, remove, clear, updateUI };
})();
