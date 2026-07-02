const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/**
 * Format a number as Indonesian Rupiah currency string.
 *   formatIDR(25000)  =>  "Rp 25.000"
 */
export const formatIDR = (value) => idrFormatter.format(value || 0);

/**
 * Format a number with Indonesian locale (thousands separator).
 *   formatNumber(25000)  =>  "25.000"
 */
export const formatNumber = (value) =>
  (Number(value) || 0).toLocaleString('id-ID');
