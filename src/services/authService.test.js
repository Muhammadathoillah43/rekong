import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock firebase modules before importing the service
vi.mock('../firebaseConfig', () => ({
  auth: { currentUser: null },
  database: {},
}));

vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  sendEmailVerification: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('firebase/database', () => ({
  ref: vi.fn((_db, path) => ({ path })),
  update: vi.fn(),
  get: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TIMESTAMP'),
}));

import {
  loginUser,
  logoutUser,
  resetPassword,
  registerUser,
  createUserProfile,
  createNewWorkspace,
  switchActiveWorkspace,
  getWorkspaceDetails,
} from './authService';

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';

import { update, get } from 'firebase/database';

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('loginUser', () => {
    it('should call signInWithEmailAndPassword with correct args', async () => {
      signInWithEmailAndPassword.mockResolvedValue({ user: { uid: '123' } });
      const result = await loginUser('test@example.com', 'password123');
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.anything(),
        'test@example.com',
        'password123'
      );
      expect(result).toEqual({ user: { uid: '123' } });
    });
  });

  describe('logoutUser', () => {
    it('should call signOut', async () => {
      signOut.mockResolvedValue(undefined);
      await logoutUser();
      expect(signOut).toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('should call sendPasswordResetEmail with correct email', async () => {
      sendPasswordResetEmail.mockResolvedValue(undefined);
      await resetPassword('test@example.com');
      expect(sendPasswordResetEmail).toHaveBeenCalledWith(
        expect.anything(),
        'test@example.com'
      );
    });
  });

  describe('registerUser', () => {
    it('should create user and send verification email', async () => {
      const mockUser = { uid: 'abc123', email: 'new@test.com' };
      createUserWithEmailAndPassword.mockResolvedValue({ user: mockUser });
      sendEmailVerification.mockResolvedValue(undefined);

      const result = await registerUser({ email: 'new@test.com', password: 'pass123' });
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
        expect.anything(),
        'new@test.com',
        'pass123'
      );
      expect(sendEmailVerification).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockUser);
    });
  });

  describe('createUserProfile', () => {
    it('should throw when user is null', async () => {
      await expect(createUserProfile(null, {})).rejects.toThrow('User tidak valid');
    });

    it('should throw when user has no uid', async () => {
      await expect(createUserProfile({}, {})).rejects.toThrow('User tidak valid');
    });

    it('should create user profile with correct structure', async () => {
      update.mockResolvedValue(undefined);
      const user = { uid: 'user123', email: 'test@test.com' };
      const data = { nama: 'John', perusahaan: 'PT Test', alamat: 'Jakarta', whatsapp: '08123' };

      const code = await createUserProfile(user, data);

      expect(code).toMatch(/^OM-/);
      expect(update).toHaveBeenCalledTimes(1);

      const updateCall = update.mock.calls[0][1];
      expect(updateCall['Users/user123']).toBeDefined();
      expect(updateCall['Users/user123'].uid).toBe('user123');
      expect(updateCall['Users/user123'].email).toBe('test@test.com');
      expect(updateCall['Users/user123'].nama).toBe('JOHN');
      expect(updateCall['Users/user123'].role).toBe('OWNER');
      expect(updateCall['Users/user123'].active_workspace).toBe(code);
    });

    it('should create workspace settings with uppercased company name', async () => {
      update.mockResolvedValue(undefined);
      const user = { uid: 'u1', email: 'a@b.com' };
      const data = { nama: 'Test', perusahaan: 'my company', alamat: 'addr', whatsapp: '123' };

      const code = await createUserProfile(user, data);

      const updateCall = update.mock.calls[0][1];
      const settingsKey = `Workspaces/${code}/Settings`;
      expect(updateCall[settingsKey].name).toBe('MY COMPANY');
      expect(updateCall[settingsKey].tipe_bisnis).toBe('RETAIL');
    });
  });

  describe('createNewWorkspace', () => {
    it('should throw when userUid is falsy', async () => {
      await expect(createNewWorkspace('', {})).rejects.toThrow('User UID kosong');
      await expect(createNewWorkspace(null, {})).rejects.toThrow('User UID kosong');
    });

    it('should throw when user profile does not exist', async () => {
      get.mockResolvedValue({ exists: () => false });
      await expect(createNewWorkspace('uid123', {})).rejects.toThrow('User profile belum ada');
    });

    it('should create new workspace and update user profile', async () => {
      get.mockResolvedValue({ exists: () => true, val: () => ({ nama: 'Test' }) });
      update.mockResolvedValue(undefined);

      const code = await createNewWorkspace('uid123', {
        perusahaan: 'new shop',
        alamat: 'alamat baru',
        whatsapp: '999',
        tipeBisnis: 'WHOLESALE',
      });

      expect(code).toMatch(/^OM-/);
      expect(update).toHaveBeenCalledTimes(1);

      const updateCall = update.mock.calls[0][1];
      expect(updateCall[`Workspaces/${code}/Settings`].name).toBe('NEW SHOP');
      expect(updateCall[`Workspaces/${code}/Settings`].tipe_bisnis).toBe('WHOLESALE');
      expect(updateCall[`Users/uid123/workspaces/${code}`]).toBe(true);
      expect(updateCall['Users/uid123/active_workspace']).toBe(code);
    });
  });

  describe('switchActiveWorkspace', () => {
    it('should throw when params are missing', async () => {
      await expect(switchActiveWorkspace('', 'WS-1')).rejects.toThrow('Data tidak lengkap');
      await expect(switchActiveWorkspace('uid', '')).rejects.toThrow('Data tidak lengkap');
    });

    it('should throw when user has no access', async () => {
      get.mockResolvedValue({ exists: () => false });
      await expect(switchActiveWorkspace('uid', 'WS-X')).rejects.toThrow('Akses ditolak');
    });

    it('should throw when workspace value is not true', async () => {
      get.mockResolvedValue({ exists: () => true, val: () => false });
      await expect(switchActiveWorkspace('uid', 'WS-X')).rejects.toThrow('Akses ditolak');
    });

    it('should update active workspace when access is granted', async () => {
      get.mockResolvedValue({ exists: () => true, val: () => true });
      update.mockResolvedValue(undefined);

      const result = await switchActiveWorkspace('uid123', 'WS-OK');
      expect(result).toBe(true);
      expect(update).toHaveBeenCalledWith(
        expect.anything(),
        { active_workspace: 'WS-OK' }
      );
    });
  });

  describe('getWorkspaceDetails', () => {
    it('should return workspace settings when they exist', async () => {
      const mockSettings = { name: 'TEST', alamat: 'Jakarta' };
      get.mockResolvedValue({ exists: () => true, val: () => mockSettings });

      const result = await getWorkspaceDetails('WS-123');
      expect(result).toEqual(mockSettings);
    });

    it('should return null when workspace does not exist', async () => {
      get.mockResolvedValue({ exists: () => false });

      const result = await getWorkspaceDetails('WS-NONE');
      expect(result).toBeNull();
    });
  });
});
