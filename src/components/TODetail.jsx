import React from 'react';
import { Package, XCircle, CheckCircle, WarningCircle } from 'phosphor-react';

const TODetail = ({ order, handleApprove, handleReject, isProcessing }) => {
  if (!order) return (
    <div className="h-full flex flex-col items-center justify-center p-10 text-center opacity-30">
       <Notepad size={60} weight="duotone" className="text-amber-500 mb-4" />
       <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Pilih Draf Untuk Review</p>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-zinc-900/20">
      <div className="shrink-0 p-6 border-b border-zinc-800">
         <h2 className="text-xl font-black text-white uppercase tracking-tight">{order.customer?.nama}</h2>
         <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Total Tagihan: <span className="text-amber-500">Rp {order.total?.toLocaleString('id-ID')}</span></p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
         <div className="bg-blue-950/20 border border-blue-900/50 p-4 rounded-2xl flex items-start gap-3">
            <WarningCircle size={20} weight="fill" className="text-blue-500 shrink-0 mt-0.5"/>
            <p className="text-[8px] font-bold text-blue-400 uppercase leading-relaxed tracking-widest">
               Approve pesanan ini akan langsung memotong stok Gudang Pusat dan memindahkannya ke Tas Mobil Sales untuk dikirim besok.
            </p>
         </div>

         {order.items?.map((item, idx) => (
            <div key={idx} className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
               <div className="flex-1 pr-4">
                  <h4 className="text-[11px] font-black text-white uppercase line-clamp-1">{item.nama}</h4>
                  <p className="text-[9px] text-zinc-500 font-bold mt-1">Stok Gudang: {item.stokGudang || 0}</p>
               </div>
               <div className="bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 text-center">
                  <span className="block text-[8px] text-zinc-500 font-black uppercase mb-0.5">Dikirim</span>
                  <span className="text-sm font-black text-amber-500">{item.qty}</span>
               </div>
            </div>
         ))}
      </div>

      <div className="shrink-0 p-4 border-t border-zinc-800 flex gap-3 bg-zinc-950">
         <button onClick={() => handleReject(order)} disabled={isProcessing} className="flex-1 py-4 bg-red-950/50 border border-red-900 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all">
            <XCircle weight="fill" size={16}/> Tolak
         </button>
         <button onClick={() => handleApprove(order)} disabled={isProcessing} className="flex-[2] py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)]">
            <CheckCircle weight="fill" size={16}/> {isProcessing ? 'MEMPROSES...' : 'Approve & Loading'}
         </button>
      </div>
    </div>
  );
};

// Pastikan ikon Notepad ter-import
import { Notepad } from 'phosphor-react';
export default TODetail;
