import React, { useState, useRef, useEffect } from 'react';
import { CaretDown } from 'phosphor-react';

// 🚀 IMPORT SELURUH MODUL OPERASIONAL BAPAK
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

// 🚀 DAFTAR PEMETAAN MODUL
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
};

const ModuleRenderer = ({ activeMenu, userRole, userData, onBack }) => {
  // 🚀 STATE UNTUK ANIMASI GESER (SWIPE)
  const [dragY, setDragY] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  
  const isDragging = useRef(false);
  const startY = useRef(0);

  // Memicu animasi naik dari bawah saat modul dibuka
  useEffect(() => {
    setIsRendered(true);
  }, []);

  // 🚀 LOGIKA PENDETEKSI JARI (TOUCH GESTURE)
  const handleStart = (clientY) => {
    startY.current = clientY;
    isDragging.current = true;
  };

  const handleMove = (clientY) => {
    if (!isDragging.current) return;
    const diff = clientY - startY.current;
    
    // Hanya izinkan layar ditarik ke BAWAH (diff > 0)
    if (diff > 0) setDragY(diff);
  };

  const handleEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;

    // Jika ditarik cukup jauh ke bawah (lebih dari 120px) -> Tutup Modul
    if (dragY > 120) {
      setIsClosing(true);
      setTimeout(() => {
        onBack(); // Lapor ke MainApp untuk kembali ke Dashboard
      }, 300);
    } else {
      // Jika tarikan nanggung -> Snap Back (Kembali Mulus ke Atas)
      setDragY(0);
    }
  };

  // 🚀 FUNGSI RENDER KOMPONEN ASLI BAPAK
  const renderModule = () => {
    const ActiveComponent = modules[activeMenu];
    
    // Jika fitur belum dibuat (Tidak ada di list import) -> Tampilkan Fallback
    if (!ActiveComponent) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-zinc-500 py-32">
          <div className="w-20 h-20 bg-zinc-900 rounded-[2rem] mb-4 animate-pulse flex items-center justify-center border border-zinc-800">
             <CaretDown size={32} weight="duotone" className="text-zinc-700" />
          </div>
          <p className="text-sm font-black uppercase tracking-widest mb-2 text-white">Modul {activeMenu}</p>
          <p className="text-[10px] uppercase tracking-widest">Sedang dalam tahap perakitan...</p>
        </div>
      );
    }

    // Wiring Khusus Modul Tim
    if (activeMenu === 'tim') {
      return <ActiveComponent user={{ role: userRole, companyCode: userData?.company_code }} />;
    }
    
    // Wiring Khusus Modul Opex
    if (activeMenu === 'opex') {
      return <ActiveComponent userRole={userRole} userData={userData} />;
    }

    // Wiring Default (Untuk Gudang, Kasir, dll)
    return <ActiveComponent userRole={userRole} />;
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex flex-col bg-black/60 backdrop-blur-md"
      style={{
        // Lempar layar ke bawah kalau belum ready/closing, jika digeser, ikuti posisi jari.
        transform: `translateY(${!isRendered ? '100%' : isClosing ? '100%' : dragY + 'px'})`,
        transition: isDragging.current ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
      }}
    >
      
      {/* 🚀 HEADER PINTAR (AREA TARIKAN JARI / GRIP AREA) */}
      <div 
        className="w-full pt-5 pb-3 bg-zinc-950 flex flex-col items-center justify-center rounded-b-[2.5rem] border-b border-zinc-800/80 shadow-[0_10px_40px_rgba(0,0,0,0.5)] cursor-grab active:cursor-grabbing z-50 relative"
        onTouchStart={(e) => handleStart(e.touches[0].clientY)}
        onTouchMove={(e) => handleMove(e.touches[0].clientY)}
        onTouchEnd={handleEnd}
        // Dukungan untuk Mouse PC
        onMouseDown={(e) => handleStart(e.clientY)}
        onMouseMove={(e) => handleMove(e.clientY)}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
      >
        {/* Indikator "Pil" bergaya iOS */}
        <div className={`w-16 h-1.5 rounded-full mb-3 transition-colors ${dragY > 80 ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-zinc-700'}`}></div>
        
        <div className="flex items-center gap-2 pointer-events-none">
          <CaretDown size={14} weight="bold" className={`transition-all ${dragY > 80 ? 'text-amber-500 translate-y-1' : 'text-zinc-600'}`} />
          <p className={`text-[8px] font-black uppercase tracking-[0.3em] transition-colors ${dragY > 80 ? 'text-amber-500' : 'text-zinc-500'}`}>
            {dragY > 120 ? 'LEPAS UNTUK KEMBALI' : 'TARIK KE BAWAH UNTUK KEMBALI'}
          </p>
          <CaretDown size={14} weight="bold" className={`transition-all ${dragY > 80 ? 'text-amber-500 translate-y-1' : 'text-zinc-600'}`} />
        </div>
      </div>

      {/* 🚀 KONTEN MODUL ASLI BAPAK */}
      <div className="flex-1 w-full bg-zinc-950 overflow-y-auto relative shadow-[0_-10px_40px_rgba(0,0,0,0.5)] custom-scrollbar">
        {renderModule()}
      </div>
      
    </div>
  );
};

export default ModuleRenderer;
