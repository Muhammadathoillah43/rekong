import React from 'react';
import { Notepad, Storefront, ClockClockwise } from 'phosphor-react';

const TOList = ({ orders, loading, selectedOrder, setSelectedOrder }) => {
  if (loading) return <div className="p-10 text-center text-amber-500 animate-pulse font-black uppercase text-[10px] tracking-widest">Scanning Network...</div>;
  if (orders.length === 0) return <div className="p-10 text-center text-zinc-600 font-black uppercase text-[10px] tracking-[0.3em] opacity-50">TIDAK ADA ANTRIAN ORDER</div>;

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
      {orders.map(order => {
         const isSelected = selectedOrder?.id === order.id;
         return (
            <div key={order.id} onClick={() => setSelectedOrder(order)} className={`p-4 rounded-3xl border cursor-pointer transition-all active:scale-95 shadow-md ${isSelected ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]' : 'bg-zinc-900/40 border-zinc-800 hover:border-amber-500/50'}`}>
               <div className="flex justify-between items-start mb-3">
                  <span className="text-[7px] font-black text-blue-400 bg-blue-950/50 px-2 py-1 rounded-md border border-blue-900 flex items-center gap-1.5 uppercase tracking-widest">
                     <ClockClockwise weight="bold" size={10}/> DRAFT
                  </span>
                  <span className="text-[11px] font-black text-amber-500">Rp {Number(order.total || 0).toLocaleString('id-ID')}</span>
               </div>
               
               <h3 className="text-white font-black uppercase text-xs truncate flex items-center gap-2 mt-1">
                  <Storefront weight="fill" className="text-zinc-500 shrink-0"/> {order.customer?.nama || 'PELANGGAN UMUM'}
               </h3>
               
               <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-800/50">
                  <div className="flex items-center gap-1.5">
                     <Notepad size={12} className="text-zinc-500" />
                     <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest">{order.items?.length || 0} Aset</span>
                  </div>
                  <span className="text-[7px] font-black text-zinc-500 uppercase tracking-widest">Sales: {order.salesName || 'TIM SALES'}</span>
               </div>
            </div>
         );
      })}
    </div>
  );
};

export default TOList;
