import React, { useState, useEffect } from 'react';
import { useAuthContext } from './context/AuthContext';
import { logoutUser, switchActiveWorkspace, getWorkspaceDetails } from './services/authService';
import Layout from './components/Layout';
import Dashboard from './modules/dashboard/Dashboard';
import ModuleRenderer from './modules/ModuleRenderer';
import { useSettings } from './hooks/useSettings';
import WorkspaceSwitcher from './modules/dashboard/WorkspaceSwitcher';
//  FIX 1: Tambahkan 'Tag' ke dalam daftar import
import { Users, Gear, Tag } from 'phosphor-react'; 
import { setTenantId } from './constants/paths';
import { toast } from 'react-hot-toast';

//  KAMUS WARNA & IKON (Ditambah Config untuk Pricing)
const SHORTCUT_CONFIG = {
  pos: { label: 'Kasir', icon: 'POS', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  etalase: { label: 'Etalase', icon: 'STORE', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  pelanggan: { label: 'CRM', icon: 'CRM', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  promo: { label: 'Promo', icon: 'DISC', color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10' },
  gudang: { label: 'Gudang', icon: 'VAULT', color: 'text-purple-500', bg: 'bg-purple-500/10' },
  transfer: { label: 'Logistik', icon: 'DOCK', color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
  pengadaan: { label: 'Supply', icon: 'BUY', color: 'text-teal-500', bg: 'bg-teal-500/10' },
  lapangan: { label: 'Sales', icon: 'FIELD', color: 'text-orange-500', bg: 'bg-orange-400/10' },
  pesanan_to: { label: 'Order Hub', icon: 'HUB', color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
  opex: { label: 'OpEx', icon: 'OPEX', color: 'text-rose-500', bg: 'bg-rose-500/10' },
  payroll: { label: 'Payroll', icon: 'PAY', color: 'text-pink-500', bg: 'bg-pink-500/10' },
  ledger: { label: 'Ledger', icon: 'BOOK', color: 'text-red-500', bg: 'bg-red-500/10' },
  modal: { label: 'Modal', icon: 'GOLD', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  pnl: { label: 'Analitik', icon: 'PNL', color: 'text-green-500', bg: 'bg-green-500/10' },
  profit_barang: { label: 'Profit', icon: 'WIN', color: 'text-lime-500', bg: 'bg-lime-500/10' },
  neraca: { label: 'Neraca', icon: 'BAL', color: 'text-sky-500', bg: 'bg-sky-500/10' },
  aset_perusahaan: { label: 'Aset', icon: 'ASSET', color: 'text-violet-500', bg: 'bg-violet-500/10' },
  belanja_aset: { label: 'Belanja', icon: 'CART', color: 'text-orange-400', bg: 'bg-orange-400/10' },
  //  FIX 2: Tambahkan entry shortcut untuk Pricing
  pricing: { label: 'Price Set', icon: 'PRICE', color: 'text-amber-400', bg: 'bg-amber-400/10' }
};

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
    { id: 'pesanan_to', label: 'Pesanan Sales (TO)', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'], bizTypes: ['RETAIL'] },
    { id: 'opname', label: 'Opname', roles: ['OWNER', 'ADMIN_GUDANG'] }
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
    { id: 'belanja_aset', label: 'Belanja Aset', roles: ['OWNER'] },
    //  FIX 3: Ganti Properti 'name' menjadi 'label' agar sinkron dengan item lain
    { id: 'pricing', label: 'Pricing Strategy', icon: <Tag weight="fill" />, roles: ['OWNER'] }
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
  const [companyName, setCompanyName] = useState(localStorage.getItem('company_name') || 'OBSIDIAN');
  const userRole = (userData?.role || 'OWNER').toUpperCase();

  const [primaryAction, setPrimaryAction] = useState(
    localStorage.getItem('primary_action') || (userRole === 'SALES' ? 'lapangan' : 'pos')
  );

  const handleSetPrimary = (id) => {
    setPrimaryAction(id);
    localStorage.setItem('primary_action', id);
  };

  useEffect(() => {
    const fetchWorkspaceInfo = async () => {
      if (currentWorkspace) {
        setTenantId(currentWorkspace);
        try {
          const details = await getWorkspaceDetails(currentWorkspace);
          if (details) {
            if (details.tipe_bisnis) setBizType(details.tipe_bisnis);
            if (details.name) {
              setCompanyName(details.name); 
              localStorage.setItem('company_name', details.name);
            }
          }
        } catch (error) {
          toast.error("Gagal memuat info workspace: " + error.message);
        }
      }
    };
    fetchWorkspaceInfo();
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
    } catch (e) {
      toast.error("Gagal pindah terminal: " + e.message, { id: loadId });
    }
  };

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
          workspaces={userData?.workspaces} currentWS={currentWorkspace}
          onSelect={handleSelectWorkspace} onClose={() => setShowSwitcher(false)}
        />
      )}

      <Layout 
        userData={userData} userRole={userRole} filteredMenus={filteredMenus}
        activeMenu={activeMenu} setActiveMenu={setActiveMenu}
        onSignOut={() => setShowSwitcher(true)}
        hideBottomNav={activeMenu !== 'dashboard'}
        companyName={companyName} 
        primaryAction={primaryAction} 
        SHORTCUT_CONFIG={SHORTCUT_CONFIG} 
      >
        {activeMenu === 'dashboard' ? (
          <Dashboard 
            userData={userData} userRole={userRole}
            allowedShortcuts={allowedShortcuts}
            setActiveMenu={setActiveMenu}
            SHORTCUT_CONFIG={SHORTCUT_CONFIG}
            onLogout={logoutUser} 
            onSwitch={() => setShowSwitcher(true)}
            companyName={companyName}
            primaryAction={primaryAction} 
            setPrimaryAction={handleSetPrimary} 
          />
        ) : (
          <ModuleRenderer 
            activeMenu={activeMenu} userRole={userRole} userData={userData}
            menuLabel={allowedShortcuts.find(m => m.id === activeMenu)?.label || "Terminal"}
  onBack={() => setActiveMenu('dashboard')}
/>
        )}
      </Layout>
    </>
  );
};

export default MainApp;
