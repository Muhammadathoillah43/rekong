import React, { useState, useEffect } from 'react';
import { CaretLeft } from 'phosphor-react';

// 🚀 IMPORT MODUL OPERASIONAL
import Gudang from '../pages/Gudang';
import Pengadaan from '../pages/Pengadaan';
import Transfer from '../pages/Transfer';
import Kasir from '../pages/Kasir';
import Opex from '../pages/Opex';
import Payroll from '../pages/Payroll';
import Pelanggan from '../pages/Pelanggan';
import Etalase from '../pages/Etalase';
import Ledger from '../pages/Ledger';
import Modal from '../pages/Modal';
import PromoManager from '../pages/PromoManager';
import TeamManager from '../pages/TeamManager';
import KasirLapangan from '../pages/KasirLapangan';
import PesananTO from '../pages/PesananTO';
import OwnerSettings from '../pages/OwnerSettings';
import Pricing from '../pages/Pricing';
import Opname from '../pages/Opname';

// 🚀 DAFTAR PEMETAAN MODUL (RADAR UTAMA)
const modules = {
  gudang: Gudang, 
  pengadaan: Pengadaan, 
  transfer: Transfer,
  pos: Kasir, 
  opex: Opex, 
  payroll: Payroll, 
  pelanggan: Pelanggan,
  etalase: Etalase, 
  ledger: Ledger, 
  modal: Modal, 
  promo: PromoManager,
  tim: TeamManager, 
  lapangan: KasirLapangan, 
  pesanan_to: PesananTO,
  settings: OwnerSettings, 
  pricing: Pricing,
  opname: Opname,
};

const ModuleRenderer = ({ activeMenu, userRole, userData, onBack, menuLabel }) => {
  const [isRendered, setIsRendered] = useState(false);

  // Efek transisi halus saat modul terbuka
  useEffect(() => {
    setIsRendered(true);
  }, [activeMenu]);

  const renderModule = () => {
    const ActiveComponent = modules[activeMenu];
    
    // Jika modul tidak ditemukan atau belum didaftarkan
    if (!ActiveComponent) {
      return (
         <div className="flex flex-col items-center justify-center py-32 text-zinc-800">
            <p className="text-[10px] font-black uppercase tracking-[0.5em]">Module Offline</p>
         </div>
      );
    }

    return <ActiveComponent userRole={userRole} userData={userData} onBack={onBack} />;
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex flex-col bg-zinc-950 transition-transform duration-300 ease-out"
      style={{ transform: `translateY(${isRendered ? '0%' : '100%'})` }}
    >
      
      {/* 💎 GLOBAL LUXURY HEADER */}
      <div className="shrink-0 p-4 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-xl flex items-center gap-4">
         <button 
            onClick={onBack} 
            className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-500 active:scale-90 transition-all shadow-lg"
         >
            <CaretLeft size={24} weight="bold" />
         </button>
         <div>
            <h1 className="text-sm font-black text-white uppercase tracking-widest leading-none">
               {menuLabel}
            </h1>
            <p className="text-[7px] text-zinc-500 font-bold uppercase tracking-[0.3em] mt-1.5">
               PT Berkah Jaya Abadi
            </p>
         </div>
      </div>

      {/* 🚀 KONTEN MODUL (Scrollable Area) */}
      <div className="flex-1 w-full overflow-y-auto scrollbar-hide focus-within:scroll-smooth">
        {renderModule()}
        
        {/* 🛡️ SPACER ANTI-KEYBOARD (PB-60VH) 
             Ditaruh di paling bawah agar user bisa scroll konten ke paling atas layar 
             saat keyboard HP muncul menutupi area bawah. */}
        <div className="h-[60vh] w-full pointer-events-none"></div>
      </div>
      
    </div>
  );
};

export default ModuleRenderer;
