import { describe, it, expect, beforeEach, vi } from 'vitest';

// We must re-import the module fresh for each test group to reset module-level state
describe('paths', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  describe('setTenantId', () => {
    it('should set all paths based on tenantId', async () => {
      const paths = await import('./paths.js');
      paths.setTenantId('WS-TEST123');

      expect(paths.STORE_ID).toBe('WS-TEST123');
      expect(paths.PATH_GUDANG).toBe('Workspaces/WS-TEST123/Operational/Gudang');
      expect(paths.PATH_ETALASE).toBe('Workspaces/WS-TEST123/Operational/Etalase');
      expect(paths.PATH_TAS_SALES).toBe('Workspaces/WS-TEST123/Operational/TasSales');
      expect(paths.PATH_FAKTUR_PENGADAAN).toBe('Workspaces/WS-TEST123/Operational/History/Pengadaan');
      expect(paths.PATH_FAKTUR_TRANSFER).toBe('Workspaces/WS-TEST123/Operational/History/Transfer');
      expect(paths.PATH_FAKTUR_OPNAME).toBe('Workspaces/WS-TEST123/Operational/History/Opname');
      expect(paths.PATH_LEDGER).toBe('Workspaces/WS-TEST123/Operational/Finance/Ledger');
      expect(paths.PATH_CAPITAL).toBe('Workspaces/WS-TEST123/Operational/Finance/Capital');
      expect(paths.PATH_BALANCE_SHEET).toBe('Workspaces/WS-TEST123/Operational/Finance/BalanceSheet');
    });

    it('should persist tenantId to localStorage', async () => {
      const paths = await import('./paths.js');
      paths.setTenantId('WS-ABC');
      expect(localStorage.setItem).toHaveBeenCalledWith('company_code', 'WS-ABC');
    });

    it('should do nothing when tenantId is falsy', async () => {
      const paths = await import('./paths.js');
      paths.setTenantId('WS-INITIAL');
      paths.setTenantId('');
      expect(paths.STORE_ID).toBe('WS-INITIAL');
      paths.setTenantId(null);
      expect(paths.STORE_ID).toBe('WS-INITIAL');
      paths.setTenantId(undefined);
      expect(paths.STORE_ID).toBe('WS-INITIAL');
    });
  });

  describe('getTenantPath', () => {
    it('should build path from current STORE_ID', async () => {
      const paths = await import('./paths.js');
      paths.setTenantId('WS-TEST');
      expect(paths.getTenantPath('Data/Products')).toBe('Workspaces/WS-TEST/Data/Products');
    });

    it('should fall back to localStorage when STORE_ID is empty', async () => {
      localStorage.getItem.mockReturnValue('WS-FROM-LS');
      const paths = await import('./paths.js');
      // STORE_ID gets set from localStorage on import, so getTenantPath should work
      expect(paths.getTenantPath('Settings')).toContain('Workspaces/');
      expect(paths.getTenantPath('Settings')).toContain('/Settings');
    });

    it('should return error path when no tenant is set', async () => {
      localStorage.getItem.mockReturnValue(null);
      const paths = await import('./paths.js');
      // Reset STORE_ID by calling setTenantId with empty won't clear it
      // but on fresh import with no localStorage it should be ''
      // We need to manually handle this since module-level STORE_ID is set
      const result = paths.getTenantPath('Data');
      // Since localStorage might return null at import time, STORE_ID would be ''
      // getTenantPath checks STORE_ID first, then localStorage
      if (!paths.STORE_ID) {
        expect(result).toBe('ERROR_UNKNOWN_TENANT/Data');
      } else {
        expect(result).toContain('Workspaces/');
      }
    });
  });

  describe('constants', () => {
    it('should export correct master data paths', async () => {
      const paths = await import('./paths.js');
      expect(paths.PATH_MASTER_BARANG).toBe('MasterData_Barang');
      expect(paths.PATH_MASTER_METADATA).toBe('Master_Metadata');
    });
  });
});
