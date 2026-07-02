import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../firebaseConfig', () => ({
  database: {},
}));

vi.mock('firebase/database', () => ({
  ref: vi.fn((_db, path) => ({ path })),
  get: vi.fn(),
}));

import { getUserData } from './userService';
import { get } from 'firebase/database';

describe('userService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getUserData', () => {
    it('should return user data when user exists', async () => {
      const mockData = { uid: 'u1', nama: 'JOHN', role: 'OWNER' };
      get.mockResolvedValue({ exists: () => true, val: () => mockData });

      const result = await getUserData('u1');
      expect(result).toEqual(mockData);
    });

    it('should return null when user does not exist', async () => {
      get.mockResolvedValue({ exists: () => false });

      const result = await getUserData('nonexistent');
      expect(result).toBeNull();
    });

    it('should call ref with correct Users path', async () => {
      const { ref } = await import('firebase/database');
      get.mockResolvedValue({ exists: () => false });

      await getUserData('uid-abc');
      expect(ref).toHaveBeenCalledWith(expect.anything(), 'Users/uid-abc');
    });
  });
});
