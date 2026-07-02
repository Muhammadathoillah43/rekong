/**
 * Filter a list of products (or any items with `nama` / `sku` fields)
 * by a search term. Case-insensitive.
 *
 * @param {Array}  items      - Array of objects with optional `nama` and `sku`
 * @param {string} searchTerm - User-entered search string
 * @returns {Array} filtered items
 */
export const filterByNameOrSku = (items, searchTerm) => {
  if (!searchTerm) return items;
  const term = searchTerm.toUpperCase();
  return items.filter(
    (b) =>
      (b.nama || '').toUpperCase().includes(term) ||
      (b.sku || '').toUpperCase().includes(term),
  );
};
