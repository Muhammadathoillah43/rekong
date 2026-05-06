import React, { useState, useEffect } from 'react';
import { useAuthContext } from './context/AuthContext';
import { logoutUser, switchActiveWorkspace, getWorkspaceDetails } from './services/authService';
import Layout from './components/Layout';
import Dashboard from './modules/dashboard/Dashboard';
import ModuleRenderer from './modules/ModuleRenderer';
import { useSettings } from './hooks/useSettings';
import WorkspaceSwitcher from './modules/dashboard/WorkspaceSwitcher';
import { Buildings, ArrowRight, SignOut, Users, Gear } from 'phosphor-react';
import { setTenantId } from './constants/paths';
import { toast } from 'react-hot-toast';

//  KEMBALIKAN SEMUA WARNA KEMEWAHAN BAPAK
const SHORTCUT_CONFIG = {
  pos: { label: 'Kasir', icon: 'POS', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'hover:border-amber-500/50' },
  etalase: { label: 'Etalase', icon: 'STORE', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'hover:border-emerald-500/50' },
  pelanggan: { label: 'CRM', icon: 'CRM', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'hover:border-blue-500/50' },
  promo: { label: 'Promo', icon: 'DISC', color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10', border: 'hover:border-fuchsia-500/50' },
  gudang: { label: 'Gudang', icon: 'VAULT', color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'hover:border-purple-500/50' },
  transfer: { label: 'Logistik', icon: 'DOCK', color: 'text-cyan-500', bg: 'bg-cyan-500/10', border: 'hover:border-cyan-500/50' },
  pengadaan: { label: 'Supply', icon: 'BUY', color: 'text-teal-500', bg: 'bg-teal-500/10', border: 'hover:border-teal-500/50' },
  lapangan: { label: 'Sales', icon: 'FIELD', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'hover:border-orange-500/50' },
  pesanan_to: { label: 'Order Hub', icon: 'HUB', color: 'text-indigo-500', bg: 'bg-indigo-500/10', border: 'hover:border-indigo-500/50' },
  opex: { label: 'OpEx', icon: 'rose-500', color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'hover:border-rose-500/50' },
  payroll: { label: 'Payroll', icon: 'PAY', color: 'text-pink-500', bg: 'bg-pink-500/10', border: 'hover:border-pink-500/50' },
  ledger: { label: 'Ledger', icon: 'BOOK', color: 'text-red-500', bg: 'bg-red-500/10', border: 'hover:border-red-500/50' },
  modal: { label: 'Modal', icon: 'GOLD', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'hover:border-yellow-500/50' },
  pnl: { label: 'Analitik', icon: 'PNL', color: 'text-green-500', bg: 'bg-green-500/10', border: 'hover:border-green-500/50' },
  profit_barang: { label: 'Profit', icon: 'WIN', color: 'text-lime-500', bg: 'bg-lime-500/10', border: 'hover:border-lime-500/50' },
  neraca: { label: 'Neraca', icon: 'BAL', color: 'text-sky-500', bg: 'bg-sky-500/10', border: 'hover:border-sky-500/50' },
  aset_perusahaan: { label: 'Aset', icon: 'ASSET', color: 'text-violet-500', bg: 'bg-violet-500/10', border: 'hover:border-violet-500/50' },
  belanja_aset: { label: 'Belanja', icon: 'CART', color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'hover:border-orange-400/50' }
};

//  KEMBALIKAN SEMUA MENU & SUNTIK LOGIKA BUNGLON
const MENU_STRUCTURE = [
  { category: "Front Office", items: [
    { id: 'dashboard', label: 'Terminal', roles: ['OWNER', 'ADMIN', 'KASIR', 'SALES', 'ADMIN_FINANCE'] },
    { id: 'pos', label: 'Kasir (POS)', roles: ['OWNER', 'KASIR', 'SALES'] },
    { id: 'etalase', label: 'Etalase Toko', roles: ['OWNER', 'ADMIN', 'KASIR'], bizTypes: ['RETAIL', 'FNB'] },
    { id: 'pelanggan', label: 'Buku Pelanggan', roles: ['OWNER', 'ADMIN', 'KASIR', 'SALES'] },
    { id: 'promo', label: 'Sistem Promo', roles: ['OWNER', 'ADMIN'] } 
  ]},
  { category: "Logistics", items: [
    { id: 'gudang', label: 'Central Vault', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'], bizTypes: ['RETAIL', 'FNB'] },
    { id: 'transfer', label: 'Logistics Dock', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'], bizTypes: ['RETAIL', 'FNB'] },
    { id: 'pengadaan', label: 'Supply Dock', roles: ['OWNER', 'ADMIN'], bizTypes: ['RETAIL', 'FNB'] },
    { id: 'lapangan', label: 'Field Force (Sales)', roles: ['OWNER', 'SALES'], bizTypes: ['RETAIL'] },
    { id: 'pesanan_to', label: 'Pesanan Sales (TO)', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'], bizTypes: ['RETAIL'] }
  ]},
  { category: "Financial & Analytics", items: [
    { id: 'opex', label: 'Operasional', roles: ['OWNER', 'ADMIN', 'ADMIN_FINANCE'] },
    { id: 'payroll', label: 'Gaji Karyawan', roles: ['OWNER', 'ADMIN_FINANCE'] },
    { id: 'ledger', label: 'Hutang Piutang', roles: ['OWNER', 'ADMIN_FINANCE'] },
    { id: 'pnl', label: 'Analitik & Laba Rugi', roles: ['OWNER'] },
    { id: 'profit_barang', label: 'Profit Barang', roles: ['OWNER'], bizTypes: ['RETAIL', 'FNB'] },
    { id: 'neraca', label: 'Laporan Neraca', roles: ['OWNER'] },
    { id: 'modal', label: 'Tambah Modal', roles: ['OWNER'] },
    { id: 'aset_perusahaan', label: 'Aset Perusahaan', roles: ['OWNER'] },
    { id: 'belanja_aset', label: 'Belanja Aset', roles: ['OWNER'] }
  ]},
  { category: "Karyawan", items: [
    { id: 'settings', label: 'COMMAND CENTER', icon: <Gear weight="fill" />, roles: ['OWNER'] },
    { id: 'tim', label: 'ELITE SQUAD', icon: <Users weight="fill" />, roles: ['OWNER'] }
  ]}
];

const MainApp = () => {
  const { userData, user } = useAuthContext();
  const { settings } = useSettings();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  
  const [currentWorkspace, setCurrentWorkspace] = useState(localStorage.getItem('company_code'));
  const [showSwitcher, setShowSwitcher] = useState(!currentWorkspace);
  const [bizType, setBizType] = useState('RETAIL'); 

  //  EFEK BUNGLON: Cek jenis toko saat ini
  useEffect(() => {
    const fetchBizType = async () => {
      if (currentWorkspace) {
        setTenantId(currentWorkspace);
        const details = await getWorkspaceDetails(currentWorkspace);
        if (details && details.tipe_bisnis) {
          setBizType(details.tipe_bisnis);
        }
      }
    };
    fetchBizType();
  }, [currentWorkspace]);

  const handleSelectWorkspace = async (code) => {
    if (code === currentWorkspace) {
      setShowSwitcher(false);
      return;
    }
    
    const loadId = toast.loading('Memindahkan Terminal...');
    try {
      await switchActiveWorkspace(user.uid, code); 
      localStorage.setItem('company_code', code);
      setCurrentWorkspace(code); 
      setShowSwitcher(false);
      setActiveMenu('dashboard'); 
      toast.success(`Terminal ${code} Aktif!`, { id: loadId, icon: '' });
    } catch (error) {
      toast.error("Gagal pindah terminal.", { id: loadId });
    }
  };

  const userRole = (userData?.role || 'OWNER').toUpperCase();

  const filteredMenus = MENU_STRUCTURE.map(cat => ({
    ...cat,
    items: cat.items.filter(item => {
      const isRoleAllowed = item.roles.includes(userRole) || userRole === 'OWNER';
      const isBizAllowed = !item.bizTypes || item.bizTypes.includes(bizType);
      return isRoleAllowed && isBizAllowed;
    })
  })).filter(cat => cat.items.length > 0); 

  const allowedShortcuts = [];
  filteredMenus.forEach(cat => {
    cat.items.forEach(item => {
      if (!['dashboard', 'settings', 'tim'].includes(item.id)) {
        allowedShortcuts.push(item);
      }
    });
  });

  return (
    <>
      {showSwitcher && (
        <WorkspaceSwitcher 
          workspaces={userData?.workspaces} 
          currentWS={currentWorkspace}
          onSelect={handleSelectWorkspace}
          onClose={() => {
            if (currentWorkspace) setShowSwitcher(false);
            else toast.error("Pilih Terminal Terlebih Dahulu!");
          }}
        />
      )}

      <Layout 
        userData={userData}
        userRole={userRole}
        filteredMenus={filteredMenus}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        onSignOut={() => setShowSwitcher(true)}
        hideBottomNav={activeMenu !== 'dashboard'}
      >
        {activeMenu === 'dashboard' ? (
          <Dashboard 
            userData={userData}
            userRole={userRole}
            allowedShortcuts={allowedShortcuts}
            setActiveMenu={setActiveMenu}
            SHORTCUT_CONFIG={SHORTCUT_CONFIG}
            //  KABEL INI YANG TADI BAPAK LUPA MASUKKAN 
            onLogout={logoutUser} 
            onSwitch={() => setShowSwitcher(true)}
          />
        ) : (
          <ModuleRenderer 
            activeMenu={activeMenu}
            userRole={userRole}
            userData={userData}
            onBack={() => setActiveMenu('dashboard')}
          />
        )}
      </Layout>
    </>
  );
};

export default MainApp;
