import React, { useState, useEffect } from 'react';
import { auth, database } from './firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { setTenantId } from './constants/paths'; 
import { Users, Gear } from 'phosphor-react'; 

import Login from './pages/Login';
import Register from './pages/Register'; //  Import baru
import Layout from './components/Layout';

// --- IMPORT MODUL OPERASIONAL ---
import Gudang from './pages/Gudang';
import Pengadaan from './pages/Pengadaan';
import Transfer from './pages/Transfer'; 
import Kasir from './pages/Kasir';
import Opex from './pages/Opex';
import Payroll from './pages/Payroll';
import Pelanggan from './pages/Pelanggan';
import Etalase from './pages/Etalase';
import Ledger from './pages/Ledger'; 
import Modal from './pages/Modal';
import PromoManager from './pages/PromoManager';
import TeamManager from './pages/TeamManager';
import KasirLapangan from './pages/KasirLapangan'; 
import PesananTO from './pages/PesananTO';

// --- IMPORT MODUL KENDALI OWNER ---
import OwnerSettings from './pages/OwnerSettings';
import { useSettings } from './hooks/useSettings';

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

const MENU_STRUCTURE = [
  { category: "Front Office", items: [
    { id: 'dashboard', label: 'Terminal', roles: ['OWNER', 'ADMIN', 'KASIR', 'SALES', 'ADMIN_FINANCE'] },
    { id: 'pos', label: 'Kasir (POS)', roles: ['OWNER', 'KASIR', 'SALES'] },
    { id: 'etalase', label: 'Etalase Toko', roles: ['OWNER', 'ADMIN', 'KASIR'] },
    { id: 'pelanggan', label: 'Buku Pelanggan', roles: ['OWNER', 'ADMIN', 'KASIR', 'SALES'] },
    { id: 'promo', label: 'Sistem Promo', roles: ['OWNER', 'ADMIN'] } 
  ]},
  { category: "Logistics", items: [
    { id: 'gudang', label: 'Central Vault', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'] },
    { id: 'transfer', label: 'Logistics Dock', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'] },
    { id: 'pengadaan', label: 'Supply Dock', roles: ['OWNER', 'ADMIN'] },
    { id: 'lapangan', label: 'Field Force (Sales)', roles: ['OWNER', 'SALES'] },
    { id: 'pesanan_to', label: 'Pesanan Sales (TO)', roles: ['OWNER', 'ADMIN', 'ADMIN_GUDANG'] }
  ]},
  { category: "Financial & Analytics", items: [
    { id: 'opex', label: 'Operasional', roles: ['OWNER', 'ADMIN', 'ADMIN_FINANCE'] },
    { id: 'payroll', label: 'Gaji Karyawan', roles: ['OWNER', 'ADMIN_FINANCE'] },
    { id: 'ledger', label: 'Hutang Piutang', roles: ['OWNER', 'ADMIN_FINANCE'] },
    { id: 'pnl', label: 'Analitik & Laba Rugi', roles: ['OWNER'] },
    { id: 'profit_barang', label: 'Profit Barang', roles: ['OWNER'] },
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

const App = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  
  //  STATE NAVIGASI AUTH (Penting!)
  const [isRegistering, setIsRegistering] = useState(false);

  const { settings } = useSettings();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const snapshot = await get(ref(database, 'Users/' + currentUser.uid));
        if (snapshot.exists()) { 
          const data = snapshot.val();
          setTenantId(data.company_code || 'rekong-e0790');
          setUserData(data); 
          localStorage.setItem('company_code', data.company_code || 'rekong-e0790');
          setUser(currentUser);
          setActiveMenu('dashboard');
        }
      } else { 
        setUser(null); setUserData(null);
      }
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  if (isAuthChecking) return <div className="bg-zinc-950 min-h-screen text-amber-500 flex justify-center items-center font-black italic uppercase tracking-widest animate-pulse">Initiating Core V8...</div>;
  
  //  LOGIKA RENDER GATEWAY (Login vs Register)
  if (!user) {
    if (isRegistering) {
      return <Register onGoToLogin={() => setIsRegistering(false)} />;
    }
    return <Login onGoToRegister={() => setIsRegistering(true)} />;
  }

  // --- SISA RENDER LAYOUT TETAP SAMA ---
  const userRole = (userData?.role || 'OWNER').toUpperCase();
  const filteredMenus = MENU_STRUCTURE.map(cat => ({
    ...cat,
    items: cat.items.filter(item => {
      if (userRole === 'OWNER') return true;
      if (item.id === 'dashboard') return true; 
      if (userData?.custom_granular_permissions && userData.custom_granular_permissions[item.id]) {
         return userData.custom_granular_permissions[item.id].includes('read');
      }
      if (settings?.permissions?.[userRole]?.[item.id]) {
         return settings.permissions[userRole][item.id].includes('read');
      }
      if (!settings?.permissions?.[userRole] && !userData?.custom_granular_permissions) {
         return item.roles.includes(userRole);
      }
      return false; 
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
    <Layout 
      userData={userData} userRole={userRole} filteredMenus={filteredMenus}
      activeMenu={activeMenu} setActiveMenu={setActiveMenu} onSignOut={() => {signOut(auth); setActiveMenu('dashboard');}}
      hideBottomNav={activeMenu !== 'dashboard'}
    >
      {activeMenu === 'dashboard' && (
        <div className="relative z-10 p-4 md:p-6 max-w-2xl mx-auto flex flex-col w-full animate-in fade-in duration-500 pb-24">
           {/* Konten Dashboard Bapak */}
           <div className="flex justify-between items-center mb-8 pt-4">
            <div>
              <h1 className="text-3xl font-black italic tracking-tighter text-amber-500 uppercase leading-none text-left">Obsidian</h1>
              <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.5em] text-left">Executive Terminal</p>
            </div>
          </div>
          <div className="bg-zinc-950/90 border border-zinc-800 rounded-[2.5rem] p-8 text-center mb-8 shadow-2xl">
              <h2 className="text-4xl font-black text-white uppercase tracking-tight mb-2">{userData?.nama || "MASTER"}</h2>
              <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{userRole}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
             {allowedShortcuts.map(menu => {
                const style = SHORTCUT_CONFIG[menu.id] || { label: menu.label, icon: 'APP', color: 'text-zinc-400', bg: 'bg-zinc-800', border: 'hover:border-zinc-500' };
                return (
                   <button key={menu.id} onClick={() => setActiveMenu(menu.id)} className={`h-28 bg-zinc-900/50 border border-zinc-800 rounded-[1.8rem] flex flex-col items-center justify-center gap-2 active:scale-95 transition-all ${style.border}`}>
                      <div className={`w-10 h-10 ${style.bg} rounded-xl flex items-center justify-center ${style.color} font-black italic text-[10px]`}>{style.icon}</div>
                      <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400 text-center">{style.label}</p>
                   </button>
                )
             })}
          </div>
          <button onClick={() => signOut(auth)} className="mt-8 w-full py-4 bg-red-950/20 border border-red-500/20 text-red-500 rounded-2xl font-black text-[9px] uppercase tracking-[0.3em]">Terminate Session</button>
        </div>
      )}
      
      {activeMenu !== 'dashboard' && (
        <div className="fixed inset-0 z-[60] bg-zinc-950 flex flex-col w-full h-full overflow-hidden">
           <div className="p-4 border-b border-zinc-900 flex items-center">
              <button onClick={() => setActiveMenu('dashboard')} className="text-amber-500 font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                 <i className="ph ph-arrow-left font-bold"></i> TERMINAL
              </button>
           </div>
           <div className="flex-1 overflow-y-auto">
              {activeMenu === 'gudang' && <Gudang userRole={userRole} />}
              {activeMenu === 'pengadaan' && <Pengadaan userRole={userRole} />}
              {activeMenu === 'transfer' && <Transfer userRole={userRole} />}
              {activeMenu === 'pos' && <Kasir userRole={userRole} />}
              {activeMenu === 'opex' && <Opex userRole={userRole} userData={userData} />}
              {activeMenu === 'payroll' && <Payroll userRole={userRole} />}
              {activeMenu === 'pelanggan' && <Pelanggan userRole={userRole} />}
              {activeMenu === 'etalase' && <Etalase userRole={userRole} />}
              {activeMenu === 'ledger' && <Ledger userRole={userRole} />}
              {activeMenu === 'modal' && <Modal userRole={userRole} />} 
              {activeMenu === 'promo' && <PromoManager userRole={userRole} />}
              {activeMenu === 'tim' && <TeamManager user={{ role: userRole, companyCode: userData?.company_code }} />}
              {activeMenu === 'lapangan' && <KasirLapangan userRole={userRole} />}
              {activeMenu === 'pesanan_to' && <PesananTO userRole={userRole} />}
              {activeMenu === 'settings' && <OwnerSettings />}
           </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
