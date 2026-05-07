import React from 'react';
import { Crown, Phone, WarningCircle, Tag, PencilSimple, CheckCircle } from 'phosphor-react';

const CustomerList = ({ customers, perms, onEdit, onSetDiscount }) => {
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

  const getLevelColor = (level) => {
     if(level === 'PLATINUM') return 'text-cyan-400 bg-cyan-900/10 border-cyan-800/30';
     if(level === 'GOLD') return 'text-amber-500 bg-amber-900/10 border-amber-800/30';
     if(level === 'SILVER') return 'text-zinc-300 bg-zinc-800/50 border-zinc-700/50';
     return 'text-zinc-600 bg-zinc-950 border-zinc-900'; 
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {customers.map((c, idx) => (
        <div key={c.id} className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-[2.5rem] flex flex-col gap-5 relative overflow-hidden shadow-xl">
          
          <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${c.level === 'PLATINUM' ? 'bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]' : c.level === 'GOLD' ? 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-zinc-800'}`}></div>

          <div className="flex justify-between items-start">
             <div className="flex-1 pr-2">
                <h3 className="text-white font-black text-xs uppercase tracking-tight leading-tight">{c.nama}</h3>
                <p className="text-zinc-500 text-[8px] font-bold flex items-center gap-1 mt-1.5 uppercase tracking-widest"><Phone size={10} weight="fill"/> {c.telepon || 'No WhatsApp'}</p>
             </div>
             <span className={`px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-[0.2em] border flex items-center gap-1.5 ${getLevelColor(c.level)}`}>
                {c.level === 'PLATINUM' || c.level === 'GOLD' ? <Crown weight="fill" size={10}/> : <CheckCircle weight="fill" size={10}/>}
                {c.level || 'REGULAR'}
             </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 shadow-inner">
                <p className="text-[6px] text-zinc-500 uppercase font-black mb-1">Lifetime Spend</p>
                <p className="text-amber-500 font-black text-xs">{formatIDR(c.totalSpend)}</p>
             </div>
             <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 shadow-inner">
                <p className="text-[6px] text-zinc-500 uppercase font-black mb-1">Obsidian Pts</p>
                <p className="text-green-500 font-black text-xs">{c.poin || 0} PTS</p>
             </div>
          </div>

          {Number(c.totalHutang) > 0 && (
             <div className="bg-red-500/5 border border-red-900/30 p-3 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-500"><WarningCircle size={14} weight="fill"/> <span className="text-[7px] font-black uppercase">Outstanding Bon</span></div>
                <span className="text-xs font-black text-red-500">{formatIDR(c.totalHutang)}</span>
             </div>
          )}

          {/* 🛡️ IZIN UPDATE: Tombol aksi hanya muncul jika diizinkan di Setting */}
          {perms?.update && (
             <div className="flex gap-2 pt-2 border-t border-zinc-800/50">
                <button onClick={() => onEdit(c)} className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center text-zinc-500 active:scale-90 transition-all">
                   <PencilSimple size={18} weight="bold" />
                </button>
                <button onClick={() => onSetDiscount(c)} className="flex-1 h-12 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-2xl text-[8px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 transition-all">
                   <Tag size={16} weight="fill" /> Suntik Diskon
                </button>
             </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CustomerList;
