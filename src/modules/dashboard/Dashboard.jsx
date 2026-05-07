import React, { useState, useEffect } from 'react';
import { Storefront, TrendUp, Wallet, ChartPieSlice, Users, ArrowsLeftRight, ArrowsClockwise, Crosshair } from 'phosphor-react';

const MetricCard = ({ icon, title, value, subtitle, colorClass }) => (
  <div className="bg-zinc-900/50 border border-zinc-800 rounded-[1.5rem] p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors">
    <div className={`flex items-center gap-2 mb-3 ${colorClass}`}>
      {icon}
      <p className="text-[9px] font-black uppercase tracking-widest">{title}</p>
    </div>
    <h3 className="text-xl font-black text-white tracking-tight">
      {value} {subtitle && <span className="text-[10px] text-zinc-500 font-bold ml-1">{subtitle}</span>}
    </h3>
  </div>
);

// 🚀 TANGKAP primaryAction & setPrimaryAction
const Dashboard = ({ userData, userRole, allowedShortcuts, setActiveMenu, SHORTCUT_CONFIG, onLogout, onSwitch, companyName, primaryAction, setPrimaryAction }) => {
  if (!userData) return null;

  const currentWS = localStorage.getItem('company_code') || userData?.company_code || 'NO-WS';
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const hour = currentTime.getHours();
  const greeting = hour < 11 ? 'Selamat Pagi' : hour < 15 ? 'Selamat Siang' : hour < 19 ? 'Selamat Sore' : 'Selamat Malam';
  const isOwner = userRole === 'OWNER';

  return (
    <div className="relative z-10 p-4 md:p-6 max-w-2xl mx-auto flex flex-col w-full animate-in fade-in duration-500 pb-24">
      
      <div className="flex justify-between items-start mb-6 pt-4">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-amber-500 uppercase leading-none truncate max-w-[250px]">{companyName || 'OBSIDIAN'}</h1>
          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.5em] mt-1">Executive Portal</p>
        </div>
        <button type="button" onClick={() => onSwitch && onSwitch()} className="flex flex-col items-end group active:scale-95 transition-all">
           <div className="flex items-center gap-2 text-amber-500 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 rounded-full border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
              <Storefront weight="fill" size={14} />
              <p className="text-[10px] font-black uppercase tracking-widest truncate max-w-[80px]">{companyName || currentWS}</p>
              <ArrowsClockwise size={12} weight="bold" className="group-hover:rotate-180 transition-transform duration-500" />
           </div>
           <p className="text-[7px] text-zinc-600 uppercase font-black tracking-[0.2em] mt-1.5 mr-2">Tap to Switch</p>
        </button>
      </div>

      <div className="mb-6 px-2">
        <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest mb-1">{greeting},</p>
        <h2 className="text-3xl font-black text-white uppercase tracking-tight truncate">{userData?.nama || "MASTER"}</h2>
      </div>

      {/* 📊 AREA ANALYTICS */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3 px-2">
          <ChartPieSlice size={16} weight="fill" className="text-amber-500" />
          <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">Executive Summary</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <MetricCard icon={<Wallet size={18} weight="duotone" />} title="Revenue" value="Rp ******" colorClass="text-emerald-500" />
          <MetricCard icon={<TrendUp size={18} weight="duotone" />} title="Sales" value="***" subtitle="Struk" colorClass="text-blue-500" />
          {isOwner && (
            <>
              <MetricCard icon={<Users size={18} weight="duotone" />} title="Active Staff" value="**" subtitle="Online" colorClass="text-purple-500" />
              <MetricCard icon={<ArrowsLeftRight size={18} weight="duotone" />} title="Stock Value" value="Rp ****" colorClass="text-orange-500" />
            </>
          )}
        </div>
      </div>

      {/* 🎯 MACRO BUTTON CONFIGURATOR (PENGGANTI QUICK ACTIONS) */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4 px-2">
          <Crosshair size={16} weight="fill" className="text-zinc-500" />
          <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em]">Setup Tombol Tengah</p>
          <div className="h-[1px] flex-1 bg-zinc-800/50 ml-2"></div>
        </div>
        
        <div className="grid grid-cols-4 gap-2">
          {(allowedShortcuts || []).map(menu => {
            const style = SHORTCUT_CONFIG[menu.id] || { label: menu.label, icon: 'APP' };
            const isSelected = primaryAction === menu.id;
            
            return (
              <button 
                key={menu.id} 
                type="button"
                onClick={() => setPrimaryAction(menu.id)} 
                className={`py-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 ${
                  isSelected 
                  ? 'bg-amber-500 text-black border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                  : 'bg-zinc-900/40 border-zinc-800/80 text-zinc-500 hover:border-zinc-600'
                }`}
              >
                <span className="font-black text-[12px] italic">{style.icon}</span>
                <span className={`text-[6px] font-black uppercase tracking-widest ${isSelected ? 'text-black/70' : 'text-zinc-600'}`}>
                  {style.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isOwner && (
        <div className="mb-4 text-center">
           <button type="button" onClick={() => onSwitch && onSwitch()} className="w-full py-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl flex items-center justify-center gap-4 group hover:border-amber-500/50 transition-all shadow-lg">
             <ArrowsLeftRight size={24} className="text-amber-500 group-hover:rotate-12 transition-transform" />
             <div className="text-left">
               <p className="text-[11px] font-black text-white uppercase tracking-widest">Switch Business Unit</p>
               <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">Pindah ke Grosir, Cafe, atau Playground</p>
             </div>
           </button>
        </div>
      )}
      
      <button type="button" onClick={onLogout} className="w-full py-4 bg-red-950/10 border border-red-900/30 text-red-500 rounded-[1.2rem] font-black text-[9px] uppercase tracking-[0.3em] hover:bg-red-900/30 active:scale-95 transition-all">
        Terminate Global Session
      </button>
    </div>
  );
};

export default Dashboard;
