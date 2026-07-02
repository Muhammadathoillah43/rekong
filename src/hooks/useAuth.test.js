import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../firebaseConfig', () => ({
  auth: {},
  database: {},
}));

vi.mock('../services/authService', () => ({
  loginUser: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    loading: vi.fn(() => 'load-id'),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { useAuth } from './useAuth';
import { loginUser } from '../services/authService';
import { toast } from 'react-hot-toast';

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with loading=false and no error', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.loading).toBe(false);
    expect(result.current.errorMsg).toBeNull();
  });

  it('should reject login when email has no @ symbol', async () => {
    const { result } = renderHook(() => useAuth());

    let loginResult;
    await act(async () => {
      loginResult = await result.current.login('invalid-email', 'pass', 'OWNER');
    });

    expect(loginResult.success).toBe(false);
    expect(loginResult.message).toBe('Wajib gunakan Email Gmail asli!');
    expect(loginUser).not.toHaveBeenCalled();
  });

  it('should call loginUser and return success for valid email', async () => {
    loginUser.mockResolvedValue({ user: { uid: '123' } });
    const { result } = renderHook(() => useAuth());

    let loginResult;
    await act(async () => {
      loginResult = await result.current.login('user@gmail.com', 'pass123', 'OWNER');
    });

    expect(loginUser).toHaveBeenCalledWith('user@gmail.com', 'pass123');
    expect(loginResult.success).toBe(true);
    expect(result.current.loading).toBe(false);
  });

  it('should handle auth/invalid-credential error', async () => {
    loginUser.mockRejectedValue({ code: 'auth/invalid-credential' });
    const { result } = renderHook(() => useAuth());

    let loginResult;
    await act(async () => {
      loginResult = await result.current.login('user@gmail.com', 'wrong', 'OWNER');
    });

    expect(loginResult.success).toBe(false);
    expect(loginResult.message).toBe('Email atau Password salah!');
  });

  it('should handle auth/too-many-requests error', async () => {
    loginUser.mockRejectedValue({ code: 'auth/too-many-requests' });
    const { result } = renderHook(() => useAuth());

    let loginResult;
    await act(async () => {
      loginResult = await result.current.login('user@gmail.com', 'pass', 'OWNER');
    });

    expect(loginResult.success).toBe(false);
    expect(loginResult.message).toBe('Terlalu banyak percobaan. Tunggu sebentar.');
  });

  it('should handle generic errors', async () => {
    loginUser.mockRejectedValue(new Error('network error'));
    const { result } = renderHook(() => useAuth());

    let loginResult;
    await act(async () => {
      loginResult = await result.current.login('user@gmail.com', 'pass', 'OWNER');
    });

    expect(loginResult.success).toBe(false);
    expect(loginResult.message).toBe('Kegagalan enkripsi login');
  });

  it('should clear errorMsg via setErrorMsg', async () => {
    loginUser.mockRejectedValue({ code: 'auth/invalid-credential' });
    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login('user@gmail.com', 'wrong', 'OWNER');
    });
    expect(result.current.errorMsg).not.toBeNull();

    act(() => {
      result.current.setErrorMsg(null);
    });
    expect(result.current.errorMsg).toBeNull();
  });

  it('should show toast.loading during login', async () => {
    loginUser.mockResolvedValue({ user: { uid: '1' } });
    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login('a@b.com', 'p', 'OWNER');
    });

    expect(toast.loading).toHaveBeenCalledWith('Memverifikasi Otoritas...');
  });
});
