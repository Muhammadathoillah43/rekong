import React, { useState, useEffect } from 'react';
import { Storefront, TrendUp, Wallet, Clock, ChartPieSlice, Users, ArrowsLeftRight, ArrowsClockwise } from 'phosphor-react';

const Dashboard = ({ userData, userRole, allowedShortcuts, setActiveMenu, SHORTCUT_CONFIG, onLogout, onSwitch }) => {
  // 🚀 FIX 1: GUARD CLAUSE (Mencegah Flicker)
  if (!userData) return null;

  // 🚀 FIX 2: SAFE FALLBACK
  const currentWS = localStorage.getItem('company_code') || userData?.company_code || 'NO-WS';
  const [currentTime, setCurrentTime] = useState(new Date());

  // 🚀 FIX 3: OPTIMASI MEMORI (Update per 60 detik)
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const hour = currentTime.getHours();
  const greeting = hour < 11 ? 'Selamat Pagi' : hour < 15 ? 'Selamat Siang' : hour < 19 ? 'Selamat Sore' : 'Selamat Malam';
  const isOwner = userRole === 'OWNER';

  return (
    <div className="relative z-10 p-4 md:p-6 max-w-2xl mx-auto flex flex-col w-full animate-in fade-in duration-500 pb-24">
      
      {/* 🚀 HEADER & TOMBOL SWITCH */}
      <div className="flex justify-between items-start mb-6 pt-4">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-amber-500 uppercase leading-none">Obsidian</h1>
          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.5em] mt-1">Executive Portal</p>
        </div>
        
        {/* 🚀 FIX 4: AMAN DARI UNDEFINED & ACCESSIBILITY */}
        <button 
          type="button"
          onClick={() => onSwitch && onSwitch()}
          className="flex flex-col items-end group active:scale-95 transition-all"
        >
           <div className="flex items-center gap-2 text-amber-500 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 rounded-full border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
              <Storefront weight="fill" size={14} />
              <p className="text-[10px] font-black uppercase tracking-widest">{currentWS}</p>
              <ArrowsClockwise size={12} weight="bold" className="group-hover:rotate-180 transition-transform duration-500" />
           </div>
           <p className="text-[7px] text-zinc-600 uppercase font-black tracking-[0.2em] mt-1.5 mr-2">Tap to Switch</p>
        </button>
      </div>

      {/* 🚀 PROFIL CEO */}
      <div className="mb-6 px-2">
        <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest mb-1">{greeting},</p>
        <h2 className="text-3xl font-black text-white uppercase tracking-tight">{userData?.nama || "MASTER"}</h2>
      </div>

      {/* 📊 AREA ANALYTICS (PANGGUNG UTAMA) */}
      <div className="space-y-3 mb-8">
        <div className="flex items-center gap-2 mb-2 px-2">
          <ChartPieSlice size={16} weight="fill" className="text-amber-500" />
          <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">Executive Summary</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-[1.5rem] p-5">
            <div className="flex items-center gap-2 mb-3 text-emerald-500">
              <Wallet size={18} weight="duotone" />
              <p className="text-[9px] font-black uppercase tracking-widest">Revenue</p>
            </div>
            <h3 className="text-xl font-black text-white tracking-tight">Rp ******</h3>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-[1.5rem] p-5">
            <div className="flex items-center gap-2 mb-3 text-blue-500">
              <TrendUp size={18} weight="duotone" />
              <p className="text-[9px] font-black uppercase tracking-widest">Sales</p>
            </div>
            <h3 className="text-xl font-black text-white tracking-tight">*** <span className="text-[10px] text-zinc-500">Struk</span></h3>
          </div>
        </div>

        {/* 🚀 KARTU TAMBAHAN KHUSUS OWNER */}
        {isOwner && (
          <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-bottom-4 duration-700">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-[1.5rem] p-5">
              <div className="flex items-center gap-2 mb-3 text-purple-500">
                <Users size={18} weight="duotone" />
                <p className="text-[9px] font-black uppercase tracking-widest">Active Staff</p>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight">** <span className="text-[10px] text-zinc-500">Online</span></h3>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-[1.5rem] p-5">
              <div className="flex items-center gap-2 mb-3 text-orange-500">
                <ArrowsLeftRight size={18} weight="duotone" />
                <p className="text-[9px] font-black uppercase tracking-widest">Stock Value</p>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight">Rp ****</h3>
            </div>
          </div>
        )}
      </div>

      {/* ⚙️ OPERATIONAL HUB (Hanya muncul jika BUKAN Owner) */}
      {!isOwner && (
        <>
          <div className="flex items-center gap-2 mb-4 px-2">
            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-[0.3em]">Operational Shortcuts</p>
            <div className="h-[1px] flex-1 bg-zinc-800/50 ml-2"></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {/* 🚀 FIX 5: ARRAY MAPPING AMAN & VISUAL KEMBALI */}
            {(allowedShortcuts || []).map(menu => {
              const style = SHORTCUT_CONFIG[menu.id] || { label: menu.label, icon: 'APP', color: 'text-zinc-400', bg: 'bg-zinc-800' };
              return (
                <button 
                  key={menu.id} 
                  type="button"
                  onClick={() => setActiveMenu(menu.id)} 
                  className="h-20 bg-zinc-900/40 border border-zinc-800 rounded-[1.2rem] flex flex-col items-center justify-center gap-1 active:scale-95 transition-all"
                >
                  <div className={`w-8 h-8 ${style.bg} rounded-lg flex items-center justify-center ${style.color} font-black text-[9px]`}>{style.icon}</div>
                  <p className="text-[7px] font-black uppercase tracking-widest text-zinc-500">{style.label}</p>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* 🚀 QUICK ACTION CEO */}
      {isOwner && (
        <div className="mt-4 px-2 text-center">
           <button 
            type="button"
            onClick={() => onSwitch && onSwitch()}
            className="w-full py-4 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center gap-3 group hover:border-amber-500/50 transition-all"
           >
             <ArrowsLeftRight size={20} className="text-amber-500 group-hover:rotate-12 transition-transform" />
             <div className="text-left">
               <p className="text-[10px] font-black text-white uppercase tracking-widest">Switch Business Unit</p>
               <p className="text-[8px] text-zinc-500 font-bold uppercase">Pindah ke Grosir, Cafe, atau Playground</p>
             </div>
           </button>
        </div>
      )}
      
      <button 
        type="button"
        onClick={onLogout} 
        className="mt-10 w-full py-4 bg-red-950/10 border border-red-900/30 text-red-500 rounded-[1.2rem] font-black text-[9px] uppercase tracking-[0.3em] hover:bg-red-900/30 transition-colors"
      >
        Terminate Global Session
      </button>
    </div>
  );
};

export default Dashboard;
