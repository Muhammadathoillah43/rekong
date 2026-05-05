import React from 'react';
import { Check, X, Clock } from 'phosphor-react';
const OpexList = ({ data, onApprove, isAdmin }) => {
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  return (
    <div className="bg-zinc-950/50 border border-zinc-900 rounded-[2rem] p-6 flex flex-col h-[500px]">
      <div className="mb-6"><h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Operational Log</h3></div>
      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
        {data.map((item) => (
          <div key={item.id} className="bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-2xl flex justify-between items-center group">
            <div className="space-y-1"><span className="text-[8px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-black">{item.kategori}</span><p className="text-white font-black text-xs mt-1">{formatIDR(item.nominal)}</p><p className="text-[9px] text-zinc-500 font-bold uppercase">{item.keperluan} • <span className="text-zinc-600">{item.requestedBy}</span></p></div>
            <div className="flex gap-2">
              {item.status === 'PENDING' ? (isAdmin ? (<><button onClick={() => onApprove(item.id, 'APPROVED')} className="bg-emerald-500/20 text-emerald-500 p-2 rounded-xl"><Check size={16} weight="bold" /></button><button onClick={() => onApprove(item.id, 'REJECTED')} className="bg-red-500/20 text-red-500 p-2 rounded-xl"><X size={16} weight="bold" /></button></>) : <Clock size={20} className="text-amber-500 animate-pulse" />) : (<span className={`text-[8px] font-black px-3 py-1 rounded-full ${item.status === 'APPROVED' ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'}`}>{item.status}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default OpexList;
