const Store = (() => {
  let _products = [];
  let _categories = [];
  let _lastFetch = 0;
  const CACHE_TTL = 5 * 60 * 1000;

  async function loadProducts(force = false) {
    const now = Date.now();
    if (!force && _products.length && (now - _lastFetch) < CACHE_TTL) return _products;
    try {
      const { products } = await Api.getProducts();
      _products = products || [];
      _lastFetch = now;
    } catch { _products = []; }
    return _products;
  }

  async function loadCategories() {
    if (_categories.length) return _categories;
    try {
      const { categories } = await Api.getCategories();
      _categories = categories || [];
    } catch { _categories = []; }
    return _categories;
  }

  function getProducts() { return _products; }
  function getCategories() { return _categories; }
  function findProduct(id) { return _products.find(p => p.id === id); }

  function clearCache() { _products = []; _categories = []; _lastFetch = 0; }

  return { loadProducts, loadCategories, getProducts, getCategories, findProduct, clearCache };
})();
