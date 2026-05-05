import React from 'react';
import { X, CheckCircle, Warning, ArrowsDownUp } from 'phosphor-react';

const EtalaseReceiver = ({ logic }) => {
  const isAdjustment = !!logic.selectedItem;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300 p-2">
      <div className="w-full max-w-md bg-zinc-950 border-t sm:border border-green-500/30 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-[0_-20px_50px_rgba(34,197,94,0.15)] animate-in slide-in-from-bottom-full duration-300 relative pb-safe">
        
        {/* iOS Handle Bar */}
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-white font-black text-base uppercase leading-tight line-clamp-1 pr-4">
               {isAdjustment ? logic.selectedItem.nama : 'Penerimaan Etalase'}
            </h2>
            <p className="text-[9px] text-green-500 font-bold uppercase tracking-widest mt-1">
               {isAdjustment ? 'Stock Correction / Opname' : 'Sync Mutation from Vault'}
            </p>
          </div>
          <button onClick={()=>{logic.setSelectedItem(null); logic.setIsReceiverOpen(false)}} className="bg-zinc-900 text-zinc-500 hover:text-white p-2 rounded-full border border-zinc-800"><X size={18} weight="bold" /></button>
        </div>
        
        {isAdjustment ? (
           <div className="space-y-6">
             <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-900 p-4 rounded-3xl border border-zinc-800 flex flex-col justify-center items-center shadow-inner">
                   <span className="text-[7px] text-zinc-500 font-black uppercase mb-1">Stok Display</span>
                   <span className="text-xl font-black text-white">{logic.selectedItem.stokToko || 0}</span>
                </div>
                <div className="bg-zinc-900 p-4 rounded-3xl border border-green-500/30 flex flex-col justify-center items-center shadow-inner focus-within:border-green-500 transition-all">
                   <span className="text-[7px] text-green-500 font-black uppercase mb-1">Input Selisih</span>
                   <input 
                      autoFocus type="number" placeholder="± 0" inputMode="numeric"
                      value={logic.adjustQty} onChange={e=>logic.setAdjustQty(e.target.value)}
                      className="bg-transparent text-center text-2xl font-black text-green-400 outline-none w-full"
                   />
                </div>
             </div>

             <div>
                <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block mb-2.5 ml-1">Alasan Penyesuaian</label>
                <div className="grid grid-cols-3 gap-2">
                   {['RUSAK', 'HILANG', 'KOREKSI'].map(r => (
                      <button 
                         key={r} onClick={()=>logic.setAdjustReason(r)}
                         className={`py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all active:scale-95 ${logic.adjustReason === r ? 'bg-green-600 border-green-500 text-white shadow-lg' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}
                      >
                         {r}
                      </button>
                   ))}
                </div>
             </div>

             <button 
                onClick={logic.handleQuickAdjust} disabled={logic.isProcessing || !logic.adjustQty}
                className="w-full bg-green-600 text-white py-4 mt-2 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-green-600/30 active:scale-95 transition-transform flex items-center justify-center gap-2"
             >
                <CheckCircle weight="bold" size={20}/> {logic.isProcessing ? 'AUTHORIZING...' : 'EKSEKUSI DATA'}
             </button>
           </div>
        ) : (
           <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
              <ArrowsDownUp size={48} weight="duotone" className="text-green-500 animate-bounce" />
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-relaxed">
                 Untuk memindahkan stok dari Gudang ke Etalase, silakan gunakan menu <span className="text-amber-500">Mutasi/Transfer</span>. Menu ini akan otomatis memperbarui rak etalase Bapak.
              </p>
              <button onClick={()=>logic.setIsReceiverOpen(false)} className="px-8 py-3 bg-zinc-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Dimengerti</button>
           </div>
        )}
      </div>
    </div>
  );
};

export default EtalaseReceiver;
