import React from 'react';
import { usePesananTO } from '../hooks/usePesananTO';
import TOList from '../components/TOList';
import TODetail from '../components/TODetail';
import { Headset } from 'phosphor-react';

const PesananTO = () => {
  const logic = usePesananTO();

  return (
    <div className="w-full h-full bg-zinc-950 flex flex-col relative overflow-hidden">
      
      {/* 🚀 HEADER COMMAND CENTER */}
      <div className="shrink-0 p-6 flex justify-between items-end border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-xl z-10">
         <div>
            <h1 className="text-2xl font-black text-white italic tracking-tighter">ORDER<span className="text-amber-500">HUB</span></h1>
            <p className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.3em] mt-1">Sales Order Authorization</p>
         </div>
         <div className="w-10 h-10 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 border border-amber-500/20">
            <Headset weight="fill" size={20} />
         </div>
      </div>

      {/* 📦 SPLIT SCREEN (RESPONSIVE) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
         {/* KIRI: DAFTAR DRAFT */}
         <div className={`w-full md:w-1/3 flex flex-col border-r border-zinc-900 ${logic.selectedOrder ? 'hidden md:flex' : 'flex'}`}>
            <div className="shrink-0 p-4 border-b border-zinc-900 bg-zinc-900/20">
               <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Antrean Approval ({logic.orders.length})</h3>
            </div>
            <TOList {...logic} />
         </div>

         {/* KANAN: DETAIL & EKSEKUSI (Bisa jadi Full Screen di HP kalau di-klik) */}
         <div className={`w-full md:flex-1 flex flex-col bg-zinc-950 ${!logic.selectedOrder ? 'hidden md:flex' : 'flex animate-in slide-in-from-right-8'}`}>
            {logic.selectedOrder && (
               <div className="md:hidden shrink-0 p-4 border-b border-zinc-900">
                  <button onClick={() => logic.setSelectedOrder(null)} className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-1">
                     &larr; Kembali ke Daftar
                  </button>
               </div>
            )}
            <TODetail {...logic} />
         </div>
      </div>
    </div>
  );
};

export default PesananTO;
