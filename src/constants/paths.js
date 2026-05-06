// 🏢 VARIABEL PENAMPUNG (Global State untuk Path)
export let STORE_ID = localStorage.getItem('company_code') || '';

// 📦 JALUR LOGISTIK (Variabel ini akan di-update oleh setTenantId)
export let PATH_GUDANG = '';
export let PATH_ETALASE = '';
export let PATH_TAS_SALES = '';

// 🧾 JALUR FAKTUR & HISTORY
export let PATH_FAKTUR_PENGADAAN = '';
export let PATH_FAKTUR_TRANSFER = '';
export let PATH_FAKTUR_OPNAME = '';

// 💰 JALUR FINANCE & ANALYTICS
export let PATH_LEDGER = '';
export let PATH_CAPITAL = '';
export let PATH_BALANCE_SHEET = '';

// 📚 KAMUS PUSAT (Data Global yang dibagikan ke semua Tenant)
export const PATH_MASTER_BARANG = 'MasterData_Barang';
export const PATH_MASTER_METADATA = 'Master_Metadata';

// 🚀 FUNGSI SAKELAR OTOMATIS (Sangat Krusial untuk Multi-Workspace)
export const setTenantId = (tenantId) => {
  if (!tenantId) return;

  STORE_ID = tenantId;
  localStorage.setItem('company_code', tenantId); 
  
  // 🏗️ STRUKTUR DATABASE BARU (Sesuai Logic Register SaaS)
  const root = `Workspaces/${tenantId}/Operational`;
  
  PATH_GUDANG = `${root}/Gudang`;
  PATH_ETALASE = `${root}/Etalase`;
  PATH_TAS_SALES = `${root}/TasSales`;
  
  PATH_FAKTUR_PENGADAAN = `${root}/History/Pengadaan`;
  PATH_FAKTUR_TRANSFER = `${root}/History/Transfer`;
  PATH_FAKTUR_OPNAME = `${root}/History/Opname`;
  
  PATH_LEDGER = `${root}/Finance/Ledger`;
  PATH_CAPITAL = `${root}/Finance/Capital`;
  PATH_BALANCE_SHEET = `${root}/Finance/BalanceSheet`;

  console.log(`🚀 GPS Obsidian Rerouted to: ${tenantId}`);
};

// 🛡️ PENUNJUK JALAN DARURAT (Anti-Bocor)
export const getTenantPath = (subPath) => {
  const currentTenant = STORE_ID || localStorage.getItem('company_code');
  if (!currentTenant) return `ERROR_UNKNOWN_TENANT/${subPath}`;
  return `Workspaces/${currentTenant}/${subPath}`;
};

// Auto-Initialize jika di localstorage sudah ada ID
if (STORE_ID) setTenantId(STORE_ID);
