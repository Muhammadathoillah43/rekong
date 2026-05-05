// 🏢 VARIABEL PENAMPUNG (Akan diisi saat Login)
export let STORE_ID = '';

// 📦 JALUR LOGISTIK LAMA (Tetap dibiarkan agar file lama tidak error)
export let PATH_GUDANG = '';
export let PATH_ETALASE = '';
export let PATH_TAS_SALES = '';

// 🧾 JALUR FAKTUR LAMA
export let PATH_FAKTUR_PENGADAAN = '';
export let PATH_FAKTUR_TRANSFER = '';
export let PATH_FAKTUR_OPNAME = '';

// 💰 JALUR FINANCE LAMA
export let PATH_LEDGER = '';
export let PATH_CAPITAL = '';
export let PATH_BALANCE_SHEET = '';

// 📚 KAMUS PUSAT 
export const PATH_MASTER_BARANG = 'MasterData_Barang';
export const PATH_MASTER_METADATA = 'Master_Metadata';

// 🚀 FUNGSI BARU V8: PENUNJUK JALAN BRANKAS PRIBADI (ANTI-BOCOR)
export const getTenantPath = (path) => {
  // Jika STORE_ID kosong, ambil dari memori HP
  const currentTenant = STORE_ID || localStorage.getItem('company_code') || 'ERROR_NO_TENANT';
  return `${currentTenant}/${path}`;
};

// 🔄 FUNGSI SAKELAR OTOMATIS (Dipanggil oleh App.jsx saat login)
export const setTenantId = (tenantId) => {
  STORE_ID = tenantId;
  localStorage.setItem('company_code', tenantId); 
  
  PATH_GUDANG = `Stores/${tenantId}/Gudang`;
  PATH_ETALASE = `Stores/${tenantId}/Etalase`;
  PATH_TAS_SALES = `Stores/${tenantId}/TasSales`;
  
  PATH_FAKTUR_PENGADAAN = `Stores/${tenantId}/History_Pengadaan`;
  PATH_FAKTUR_TRANSFER = `Stores/${tenantId}/History_Transfer`;
  PATH_FAKTUR_OPNAME = `Stores/${tenantId}/History_Opname`;
  
  PATH_LEDGER = `Stores/${tenantId}/Finance/Ledger`;
  PATH_CAPITAL = `Stores/${tenantId}/Finance/Capital`;
  PATH_BALANCE_SHEET = `Stores/${tenantId}/Finance/BalanceSheet`;
};
