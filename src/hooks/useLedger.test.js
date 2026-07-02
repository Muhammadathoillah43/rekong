import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../firebaseConfig', () => ({
  database: {},
}));

vi.mock('firebase/database', () => ({
  ref: vi.fn((_db, path) => ({ path })),
  onValue: vi.fn((_ref, cb) => {
    cb({ exists: () => false });
    return vi.fn();
  }),
  update: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TS'),
  increment: vi.fn((val) => ({ _increment: val })),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    loading: vi.fn(() => 'load-id'),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { useLedger } from './useLedger';
import { update, onValue } from 'firebase/database';
import { toast } from 'react-hot-toast';

describe('useLedger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('company_code', 'WS-TEST');
  });

  it('should initialize with PIUTANG mode', () => {
    const { result } = renderHook(() => useLedger());
    expect(result.current.mode).toBe('PIUTANG');
    expect(result.current.filteredRecords).toEqual([]);
    expect(result.current.searchTerm).toBe('');
  });

  it('should switch mode between PIUTANG and HUTANG', () => {
    const { result } = renderHook(() => useLedger());

    act(() => {
      result.current.setMode('HUTANG');
    });
    expect(result.current.mode).toBe('HUTANG');

    act(() => {
      result.current.setMode('PIUTANG');
    });
    expect(result.current.mode).toBe('PIUTANG');
  });

  it('should filter records by search term (case-insensitive)', () => {
    // Mock onValue to return test data
    onValue.mockImplementation((_ref, cb) => {
      cb({
        exists: () => true,
        val: () => ({
          c1: { nama: 'TOKO MAKMUR', totalHutang: 500000 },
          c2: { nama: 'WARUNG JAYA', totalHutang: 300000 },
          c3: { nama: 'PT SUKSES', totalHutang: 0 },
        }),
      });
      return vi.fn();
    });

    const { result } = renderHook(() => useLedger());

    // c3 has totalHutang 0, so it's filtered out
    expect(result.current.filteredRecords).toHaveLength(2);

    act(() => {
      result.current.setSearchTerm('makmur');
    });
    expect(result.current.filteredRecords).toHaveLength(1);
    expect(result.current.filteredRecords[0].nama).toBe('TOKO MAKMUR');

    act(() => {
      result.current.setSearchTerm('JAYA');
    });
    expect(result.current.filteredRecords).toHaveLength(1);
    expect(result.current.filteredRecords[0].nama).toBe('WARUNG JAYA');
  });

  it('should exclude records with 0 totalHutang', () => {
    onValue.mockImplementation((_ref, cb) => {
      cb({
        exists: () => true,
        val: () => ({
          c1: { nama: 'A', totalHutang: 100 },
          c2: { nama: 'B', totalHutang: 0 },
          c3: { nama: 'C' }, // no totalHutang field
        }),
      });
      return vi.fn();
    });

    const { result } = renderHook(() => useLedger());
    expect(result.current.filteredRecords).toHaveLength(1);
    expect(result.current.filteredRecords[0].nama).toBe('A');
  });

  describe('processPayment', () => {
    it('should not process when no record is selected', async () => {
      const { result } = renderHook(() => useLedger());

      await act(async () => {
        await result.current.processPayment(50000);
      });

      expect(update).not.toHaveBeenCalled();
    });

    it('should not process when amount is 0 or negative', async () => {
      onValue.mockImplementation((_ref, cb) => {
        cb({
          exists: () => true,
          val: () => ({
            c1: { nama: 'TOKO A', totalHutang: 100000 },
          }),
        });
        return vi.fn();
      });

      const { result } = renderHook(() => useLedger());

      act(() => {
        result.current.setSelectedRecord({ id: 'c1', nama: 'TOKO A' });
      });

      await act(async () => {
        await result.current.processPayment(0);
      });

      expect(update).not.toHaveBeenCalled();
    });

    it('should process payment and create ledger log', async () => {
      update.mockResolvedValue(undefined);
      onValue.mockImplementation((_ref, cb) => {
        cb({
          exists: () => true,
          val: () => ({
            c1: { nama: 'TOKO A', totalHutang: 100000 },
          }),
        });
        return vi.fn();
      });

      const { result } = renderHook(() => useLedger());

      act(() => {
        result.current.setSelectedRecord({ id: 'c1', nama: 'TOKO A' });
        result.current.setIsPaymentOpen(true);
      });

      await act(async () => {
        await result.current.processPayment(50000);
      });

      expect(update).toHaveBeenCalled();
      const updatePayload = update.mock.calls[0][1];

      // Should decrement totalHutang
      const hutangKey = Object.keys(updatePayload).find((k) => k.includes('totalHutang'));
      expect(hutangKey).toBeTruthy();

      // Should create ledger log
      const logKey = Object.keys(updatePayload).find((k) => k.includes('Ledger_Logs'));
      expect(logKey).toBeTruthy();
      expect(updatePayload[logKey].type).toBe('PIUTANG');
      expect(updatePayload[logKey].amount).toBe(50000);

      expect(toast.success).toHaveBeenCalled();
      expect(result.current.isPaymentOpen).toBe(false);
      expect(result.current.selectedRecord).toBeNull();
    });

    it('should handle payment errors', async () => {
      update.mockRejectedValue(new Error('DB Error'));
      onValue.mockImplementation((_ref, cb) => {
        cb({
          exists: () => true,
          val: () => ({
            c1: { nama: 'TOKO A', totalHutang: 100000 },
          }),
        });
        return vi.fn();
      });

      const { result } = renderHook(() => useLedger());

      act(() => {
        result.current.setSelectedRecord({ id: 'c1', nama: 'TOKO A' });
      });

      await act(async () => {
        await result.current.processPayment(50000);
      });

      expect(toast.error).toHaveBeenCalledWith('DB Error', expect.anything());
    });
  });
});
