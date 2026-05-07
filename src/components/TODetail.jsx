import React from 'react';
import { Notepad, XCircle, CheckCircle, WarningCircle } from 'phosphor-react';

const TODetail = ({ order, handleApprove, handleReject, isProcessing, perms }) => {
  if (!order) return (
    <div className="h-full flex flex-col items-center justify-center p-10 text-center opacity-30">
       <Notepad size={64} weight="duotone" className="text-amber-500 mb-4" />
       <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Pilih Draf Untuk Review</p>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-zinc-900/20">
      <div className="shrink-0 p-5 md:p-6 border-b border-zinc-800 bg-zinc-950/50">
         <h2 className="text-lg font-black text-white uppercase tracking-tight leading-tight">{order.customer?.nama}</h2>
         <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Estimasi Tagihan: <span className="text-amber-500 text-[11px] ml-1">Rp {Number(order.total || 0).toLocaleString('id-ID')}</span></p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 scrollbar-hide">
         <div className="bg-blue-950/20 border border-blue-900/50 p-4 rounded-2xl flex items-start gap-3 shadow-inner">
            <WarningCircle size={20} weight="fill" className="text-blue-500 shrink-0 mt-0.5"/>
            <p className="text-[8px] font-bold text-blue-400 uppercase leading-relaxed tracking-widest">
               Approve pesanan ini akan memindahkan stok Gudang Pusat ke <span className="text-amber-500 font-black">TAS SALES ({order.salesName})</span> untuk dikirim hari ini.
            </p>
         </div>

         {order.items?.map((item, idx) => (
            <div key={idx} className="bg-zinc-900/60 p-4 rounded-[1.5rem] border border-zinc-800 flex justify-between items-center shadow-md">
               <div className="flex-1 pr-4">
                  <span className="text-[7px] font-black text-zinc-500 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">{item.sku}</span>
                  <h4 className="text-[11px] font-black text-white uppercase line-clamp-1 mt-1">{item.nama}</h4>
                  <div className="flex items-center gap-2 mt-1.5">
                     <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-widest">Vault Saat Ini:</span>
                     <span className={`text-[9px] font-black ${Number(item.stokGudang) < item.qty ? 'text-red-500 animate-pulse' : 'text-blue-400'}`}>{item.stokGudang || 0}</span>
                  </div>
               </div>
               <div className="bg-zinc-950 px-5 py-2.5 rounded-xl border border-zinc-800 text-center shadow-inner">
                  <span className="block text-[7px] text-zinc-500 font-black uppercase tracking-widest mb-0.5">Order (Load)</span>
                  <span className="text-base font-black text-amber-500">{item.qty}</span>
               </div>
            </div>
         ))}
      </div>

      <div className="shrink-0 p-5 border-t border-zinc-800 flex gap-3 bg-zinc-950 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-10">
         <button onClick={() => handleReject(order)} disabled={isProcessing || !perms.update} className="flex-1 py-4 bg-red-950/50 border border-red-900/50 hover:border-red-500 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-30">
            <XCircle weight="fill" size={16}/> Tolak
         </button>
         <button onClick={() => handleApprove(order)} disabled={isProcessing || !perms.update} className="flex-[2] py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] disabled:opacity-30">
            <CheckCircle weight="bold" size={18}/> {isProcessing ? 'AUTHORIZING...' : 'APPROVE & LOAD'}
         </button>
      </div>
    </div>
  );
};

export default TODetail;
