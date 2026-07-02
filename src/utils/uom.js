/**
 * Calculate the unit-of-measure multiplier that converts a given UOM
 * to the smallest unit (PCS).
 *
 * Supports both 2-level (satuanBesar → satuanKecil) and
 * 3-level (satuanBesar → satuanTengah → satuanKecil) hierarchies.
 *
 * @param {object} item        - Product record from Firebase
 * @param {string} [selectedUom] - The UOM being used (defaults to satuanBesar)
 * @returns {number} multiplier to convert 1 of selectedUom to PCS
 */
export const getUomMultiplier = (item, selectedUom) => {
  if (!item) return 1;

  const uom = selectedUom || item.satuanBesar;

  if (uom === item.satuanBesar) {
    if (item.tipeUom === '3_LEVEL') {
      return (
        (Number(item.konversiBesarTengah) || 1) *
        (Number(item.konversiTengahKecil) || 1)
      );
    }
    return Number(item.konversiBesarKecil || item.konversi) || 1;
  }

  if (uom === item.satuanTengah) {
    return Number(item.konversiTengahKecil) || 1;
  }

  return 1;
};
