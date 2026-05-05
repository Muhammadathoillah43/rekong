import React from 'react';
import { Crown, Phone, Wallet, WarningCircle, Tag, PencilSimple, CheckCircle } from 'phosphor-react';

//  1. TERIMA PROPS 'perms' SEBAGAI CCTV
const CustomerList = ({ customers, perms, onEdit, onSetDiscount }) => {
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

  const getLevelColor = (level) => {
     if(level === 'PLATINUM') return 'text-cyan-400 bg-cyan-950/30 border-cyan-900/50';
     if(level === 'GOLD') return 'text-amber-500 bg-amber-950/30 border-amber-900/50';
     if(level === 'SILVER') return 'text-zinc-300 bg-zinc-800 border-zinc-700';
     return 'text-zinc-500 bg-zinc-900 border-zinc-800'; 
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {customers.map((c, idx) => (
        <div key={c.id} className="bg-zinc-950 border border-zinc-800 p-4 rounded-3xl flex flex-col gap-3 relative overflow-hidden group">
          
          {/* Efek Garis Kasta */}
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${c.level === 'PLATINUM' ? 'bg-cyan-400' : c.level === 'GOLD' ? 'bg-amber-500' : c.level === 'SILVER' ? 'bg-zinc-400' : 'bg-zinc-800'}`}></div>

          <div className="flex justify-between items-start pl-2">
             <div className="flex-1 pr-2">
                <h3 className="text-white font-black text-sm uppercase tracking-tight line-clamp-1">{c.nama}</h3>
                <p className="text-zinc-500 text-[9px] font-bold flex items-center gap-1 mt-1"><Phone size={12} weight="fill"/> {c.telepon || 'NO WA KOSONG'}</p>
             </div>
             
             {/* Kasta Badge */}
             <div className="flex flex-col items-end gap-1">
                <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border flex items-center gap-1 ${getLevelColor(c.level)}`}>
                   {c.level === 'PLATINUM' || c.level === 'GOLD' ? <Crown weight="fill" size={10}/> : <CheckCircle weight="fill" size={10}/>}
                   {c.level || 'REGULAR'}
                </span>
                {idx === 0 && <span className="text-[7px] text-amber-500 font-black uppercase tracking-widest animate-pulse"> Sultan Top 1</span>}
             </div>
          </div>

          <div className="flex gap-2 pl-2 mt-1">
             <div className="flex-1 bg-zinc-900/50 p-2.5 rounded-2xl border border-zinc-800/50 flex flex-col justify-center">
                <p className="text-[7px] text-zinc-500 uppercase font-black tracking-widest mb-0.5">Total Belanja</p>
                <p className="text-amber-500 font-black text-xs">{formatIDR(c.totalSpend)}</p>
             </div>
             <div className="flex-1 bg-zinc-900/50 p-2.5 rounded-2xl border border-zinc-800/50 flex flex-col justify-center">
                <p className="text-[7px] text-zinc-500 uppercase font-black tracking-widest mb-0.5">Poin Tersedia</p>
                <p className="text-green-400 font-black text-xs">{c.poin || 0} PTS</p>
             </div>
          </div>

          {(c.totalHutang > 0) && (
             <div className="bg-red-950/20 border border-red-900/30 p-2.5 rounded-2xl ml-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-red-500"><WarningCircle size={14} weight="fill"/> <span className="text-[8px] font-black uppercase tracking-widest">Ada Hutang</span></div>
                <span className="text-xs font-black text-red-500">{formatIDR(c.totalHutang)}</span>
             </div>
          )}

          {/*  2. BUNGKUS TOMBOL DENGAN CCTV. 
              Hanya muncul jika kasir memiliki hak UPDATE di menu Pelanggan */}
          {perms?.update && (
             <div className="flex gap-2 pl-2 mt-1">
                <button onClick={() => onEdit(c)} className="w-12 h-10 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl flex items-center justify-center active:scale-90 transition-transform">
                   <PencilSimple size={16} weight="bold" />
                </button>
                <button onClick={() => onSetDiscount(c)} className="flex-1 h-10 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition-transform">
                   <Tag size={14} weight="fill" /> Pasang Diskon Barang
                </button>
             </div>
          )}

        </div>
      ))}
    </div>
  );
};

export default CustomerList;
