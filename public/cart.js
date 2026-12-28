// Single source of truth for cart quantities and product identity.
(() => {
  const products = window.MOC_CATALOG.products;
  const limit = p => p.kind === 'digital' ? 1 : 20;
  const find = id => products.find(p => p.id === id);
  function legacyId(name) {
    const matches = products.filter(p => p.name === name);
    return matches.length === 1 ? matches[0].id : null;
  }
  function normalize(values, legacy = false) {
    const result = [], quantities = new Map();
    for (const value of Array.isArray(values) ? values : []) {
      const p = find(legacy ? legacyId(value) : value);
      if (!p) continue;
      const quantity = quantities.get(p.id) || 0;
      if (quantity >= limit(p) || (!quantity && quantities.size >= 30)) continue;
      quantities.set(p.id, quantity + 1);
      result.push(p.id);
    }
    return result;
  }
  function rows(values) {
    const quantities = new Map();
    for (const id of normalize(values)) quantities.set(id, (quantities.get(id) || 0) + 1);
    return [...quantities].map(([id, quantity]) => ({product: find(id), quantity}));
  }
  function update(values, id, action) {
    const p = find(id);
    const result = normalize(values);
    if (!p) return {values: result, status: 'missing'};
    const quantity = result.filter(x => x === id).length;
    if (action === 'less') {
      if (quantity) result.splice(result.indexOf(id), 1);
      return {values: result, status: 'removed'};
    }
    if (action === 'buy' && quantity) return {values: result, status: 'present'};
    if (quantity >= limit(p) || (!quantity && new Set(result).size >= 30)) {
      return {values: result, status: 'limit'};
    }
    result.push(id);
    return {values: result, status: 'added'};
  }
  window.MOC_CART = {
    key: 'moc-cart-v2', normalize, rows, update, limit, legacyId,
    read() {
      // Existing name-based data remains untouched for rollback.
      try {
        const saved = localStorage.getItem('moc-cart-v2');
        if (saved !== null) return normalize(JSON.parse(saved));
        return normalize(JSON.parse(localStorage.getItem('moc-cart') || '[]'), true);
      } catch { return []; }
    },
    persist(values) {
      // Do not erase a saved cart when the catalog failed to load.
      if (!window.MOC_CATALOG.error) {
        try { localStorage.setItem('moc-cart-v2', JSON.stringify(normalize(values))); } catch {}
      }
    }
  };
})();
