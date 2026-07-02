import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../firebaseConfig', () => ({
  database: {},
}));

vi.mock('firebase/database', () => ({
  ref: vi.fn(),
  update: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TS'),
  onValue: vi.fn((_ref, cb) => {
    // Default: no data
    cb({ exists: () => false });
    return vi.fn();
  }),
  increment: vi.fn((val) => ({ _increment: val })),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    loading: vi.fn(() => 'load-id'),
  },
}));

import { useKasir } from './useKasir';
import { toast } from 'react-hot-toast';
import { update } from 'firebase/database';

describe('useKasir', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('company_code', 'WS-TEST');
  });

  it('should initialize with empty cart and CATALOG tab', () => {
    const { result } = renderHook(() => useKasir());
    expect(result.current.cart).toEqual([]);
    expect(result.current.activeTab).toBe('CATALOG');
    expect(result.current.totalItemQty).toBe(0);
  });

  describe('addToCart', () => {
    it('should add item to cart when stock is available', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'prod1',
        satuanBesar: 'KARTON',
        satuanTengah: null,
        tipeUom: '2_LEVEL',
        konversiBesarKecil: 12,
        stokToko: 10,
        stokGudang: 50,
        hargaJual: 5000,
        hargaJualGrosirStandar: 50000,
      };

      act(() => {
        result.current.addToCart(item, 'PCS');
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].customId).toBe('prod1_PCS');
      expect(result.current.cart[0].qty).toBe(1);
      expect(result.current.cart[0].multiplierPcs).toBe(1);
      expect(result.current.cart[0].stockSource).toBe('ETALASE');
      expect(toast.success).toHaveBeenCalledWith('PCS masuk keranjang');
    });

    it('should use GUDANG source when UOM is satuanBesar', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'prod1',
        satuanBesar: 'KARTON',
        tipeUom: '2_LEVEL',
        konversiBesarKecil: 12,
        stokToko: 0,
        stokGudang: 50,
        hargaJual: 5000,
        hargaJualGrosirStandar: 50000,
      };

      act(() => {
        result.current.addToCart(item, 'KARTON');
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].stockSource).toBe('GUDANG');
      expect(result.current.cart[0].multiplierPcs).toBe(12);
    });

    it('should increment qty for existing cart item', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'prod1',
        satuanBesar: 'KARTON',
        tipeUom: '2_LEVEL',
        stokToko: 10,
        stokGudang: 5,
        hargaJual: 5000,
      };

      act(() => {
        result.current.addToCart(item, 'PCS');
      });
      act(() => {
        result.current.addToCart(item, 'PCS');
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].qty).toBe(2);
    });

    it('should show error when stock is insufficient', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'prod1',
        satuanBesar: 'KARTON',
        tipeUom: '2_LEVEL',
        stokToko: 0,
        stokGudang: 5,
        hargaJual: 5000,
      };

      act(() => {
        result.current.addToCart(item, 'PCS');
      });

      expect(result.current.cart).toHaveLength(0);
      expect(toast.error).toHaveBeenCalledWith('Stok ETALASE Habis!');
    });

    it('should compute multiplier for 3-level UOM', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'prod1',
        satuanBesar: 'KARTON',
        satuanTengah: 'PACK',
        tipeUom: '3_LEVEL',
        konversiBesarTengah: 4,
        konversiTengahKecil: 6,
        stokGudang: 100,
        hargaJual: 1000,
        hargaJualGrosirStandar: 20000,
      };

      act(() => {
        result.current.addToCart(item, 'KARTON');
      });

      expect(result.current.cart[0].multiplierPcs).toBe(24); // 4 * 6
    });

    it('should compute multiplier for satuanTengah', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'prod1',
        satuanBesar: 'KARTON',
        satuanTengah: 'PACK',
        tipeUom: '3_LEVEL',
        konversiBesarTengah: 4,
        konversiTengahKecil: 6,
        stokGudang: 100,
        hargaJual: 1000,
        hargaJualGrosirStandar: 6000,
      };

      act(() => {
        result.current.addToCart(item, 'PACK');
      });

      // satuanTengah multiplier = konversiTengahKecil = 6
      expect(result.current.cart[0].multiplierPcs).toBe(6);
    });
  });

  describe('updateQty', () => {
    it('should update quantity of a cart item', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'p1',
        satuanBesar: 'BOX',
        tipeUom: '2_LEVEL',
        stokToko: 10,
        hargaJual: 1000,
      };

      act(() => {
        result.current.addToCart(item, 'PCS');
      });
      act(() => {
        result.current.updateQty('p1_PCS', 5);
      });

      expect(result.current.cart[0].qty).toBe(5);
    });

    it('should remove item when qty is 0 or less', () => {
      const { result } = renderHook(() => useKasir());
      const item = {
        id: 'p1',
        satuanBesar: 'BOX',
        tipeUom: '2_LEVEL',
        stokToko: 10,
        hargaJual: 1000,
      };

      act(() => {
        result.current.addToCart(item, 'PCS');
      });
      act(() => {
        result.current.updateQty('p1_PCS', 0);
      });

      expect(result.current.cart).toHaveLength(0);
    });
  });

  describe('calculateTotals', () => {
    it('should calculate subtotal and change correctly', () => {
      const { result } = renderHook(() => useKasir());

      act(() => {
        result.current.setCart([
          { customId: 'a_PCS', qty: 3, hargaVarian: 5000, multiplierPcs: 1, stockSource: 'ETALASE' },
          { customId: 'b_PCS', qty: 2, hargaVarian: 10000, multiplierPcs: 1, stockSource: 'ETALASE' },
        ]);
        result.current.setAmountPaid('50000');
      });

      const totals = result.current.calculateTotals();
      expect(totals.subtotal).toBe(35000); // 3*5000 + 2*10000
      expect(totals.grandTotal).toBe(35000);
      expect(totals.change).toBe(15000); // 50000 - 35000
    });

    it('should apply grosir price when conditions are met', () => {
      const { result } = renderHook(() => useKasir());

      act(() => {
        result.current.setCart([
          {
            customId: 'a_BOX',
            qty: 10,
            hargaVarian: 50000,
            multiplierPcs: 12,
            stockSource: 'GUDANG',
            minQtyGrosir: 5,
            hargaJualGrosir: 45000,
          },
        ]);
      });

      const totals = result.current.calculateTotals();
      // qty 10 >= minQtyGrosir 5, so price = 45000
      expect(totals.subtotal).toBe(450000); // 10 * 45000
    });

    it('should use normal price when qty is below grosir threshold', () => {
      const { result } = renderHook(() => useKasir());

      act(() => {
        result.current.setCart([
          {
            customId: 'a_BOX',
            qty: 2,
            hargaVarian: 50000,
            multiplierPcs: 12,
            stockSource: 'GUDANG',
            minQtyGrosir: 5,
            hargaJualGrosir: 45000,
          },
        ]);
      });

      const totals = result.current.calculateTotals();
      expect(totals.subtotal).toBe(100000); // 2 * 50000
    });

    it('should handle empty cart', () => {
      const { result } = renderHook(() => useKasir());
      const totals = result.current.calculateTotals();
      expect(totals.subtotal).toBe(0);
      expect(totals.grandTotal).toBe(0);
      expect(totals.calculatedCart).toEqual([]);
    });
  });

  describe('totalItemQty', () => {
    it('should sum all item quantities', () => {
      const { result } = renderHook(() => useKasir());

      act(() => {
        result.current.setCart([
          { customId: 'a', qty: 3 },
          { customId: 'b', qty: 7 },
        ]);
      });

      expect(result.current.totalItemQty).toBe(10);
    });
  });

  describe('handleCheckout', () => {
    it('should not process when cart is empty', async () => {
      const { result } = renderHook(() => useKasir());

      await act(async () => {
        await result.current.handleCheckout();
      });

      expect(update).not.toHaveBeenCalled();
    });

    it('should call update with stock decrements and transaction history', async () => {
      update.mockResolvedValue(undefined);
      const { result } = renderHook(() => useKasir());

      act(() => {
        result.current.setCart([
          {
            customId: 'p1_PCS',
            id: 'p1',
            qty: 2,
            hargaVarian: 5000,
            multiplierPcs: 1,
            stockSource: 'ETALASE',
          },
        ]);
      });

      await act(async () => {
        await result.current.handleCheckout();
      });

      expect(update).toHaveBeenCalled();
      expect(result.current.cart).toEqual([]);
      expect(result.current.activeTab).toBe('CATALOG');
      expect(toast.success).toHaveBeenCalled();
    });
  });
});
