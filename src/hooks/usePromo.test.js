import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../firebaseConfig', () => ({
  database: {},
}));

const onValueCallbacks = [];
vi.mock('firebase/database', () => ({
  ref: vi.fn((_db, path) => ({ path })),
  onValue: vi.fn((_ref, cb) => {
    onValueCallbacks.push(cb);
    cb({ exists: () => false });
    return vi.fn();
  }),
  update: vi.fn(),
  remove: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TS'),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    loading: vi.fn(() => 'load-id'),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { usePromo } from './usePromo';
import { update, remove } from 'firebase/database';
import { toast } from 'react-hot-toast';

describe('usePromo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    onValueCallbacks.length = 0;
    localStorage.setItem('company_code', 'WS-TEST');
    globalThis.confirm = vi.fn(() => true);
  });

  it('should initialize with empty promos and loading=true', () => {
    const { result } = renderHook(() => usePromo());
    expect(result.current.promos).toEqual([]);
    expect(result.current.isFormOpen).toBe(false);
    expect(result.current.isProcessing).toBe(false);
  });

  describe('savePromo', () => {
    it('should save promo with uppercased name', async () => {
      update.mockResolvedValue(undefined);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.savePromo({
          namaPromo: 'buy one get one',
          syaratQty: '3',
          rewardValue: '5000',
        });
      });

      expect(update).toHaveBeenCalledTimes(1);
      const updateCall = update.mock.calls[0];
      const payload = updateCall[1];
      expect(payload.namaPromo).toBe('BUY ONE GET ONE');
      expect(payload.syaratQty).toBe(3);
      expect(payload.rewardValue).toBe(5000);
      expect(payload.status).toBe('AKTIF');
      expect(toast.success).toHaveBeenCalled();
    });

    it('should use existing id when editing', async () => {
      update.mockResolvedValue(undefined);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.savePromo({
          id: 'PROMO-EXISTING',
          namaPromo: 'test',
          syaratQty: '1',
          rewardValue: '100',
        });
      });

      const updateRef = update.mock.calls[0][0];
      expect(updateRef.path).toContain('PROMO-EXISTING');
    });

    it('should generate new id when creating', async () => {
      update.mockResolvedValue(undefined);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.savePromo({
          namaPromo: 'new promo',
          syaratQty: '2',
          rewardValue: '500',
        });
      });

      const updateRef = update.mock.calls[0][0];
      expect(updateRef.path).toContain('PROMO-');
    });

    it('should handle save errors', async () => {
      update.mockRejectedValue(new Error('DB error'));
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.savePromo({
          namaPromo: 'test',
          syaratQty: '1',
          rewardValue: '0',
        });
      });

      expect(toast.error).toHaveBeenCalled();
      expect(result.current.isProcessing).toBe(false);
    });
  });

  describe('togglePromoStatus', () => {
    it('should toggle from AKTIF to NONAKTIF', async () => {
      update.mockResolvedValue(undefined);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.togglePromoStatus('PROMO-1', 'AKTIF');
      });

      const updatePayload = update.mock.calls[0][1];
      expect(updatePayload.status).toBe('NONAKTIF');
    });

    it('should toggle from NONAKTIF to AKTIF', async () => {
      update.mockResolvedValue(undefined);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.togglePromoStatus('PROMO-1', 'NONAKTIF');
      });

      const updatePayload = update.mock.calls[0][1];
      expect(updatePayload.status).toBe('AKTIF');
    });
  });

  describe('deletePromo', () => {
    it('should remove promo when confirmed', async () => {
      remove.mockResolvedValue(undefined);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.deletePromo('PROMO-DEL');
      });

      expect(remove).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Promo Dihapus');
    });

    it('should not remove promo when user cancels', async () => {
      globalThis.confirm = vi.fn(() => false);
      const { result } = renderHook(() => usePromo());

      await act(async () => {
        await result.current.deletePromo('PROMO-NO');
      });

      expect(remove).not.toHaveBeenCalled();
    });
  });
});
