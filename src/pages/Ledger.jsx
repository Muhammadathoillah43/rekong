import React, { useState } from 'react';
import { useLedger } from '../hooks/useLedger';
import { usePermission } from '../hooks/usePermission';
import DeniedUI from '../components/DeniedUI';
import { MagnifyingGlass, Wallet, ArrowUpRight, ArrowDownLeft, X, CheckCircle } from 'phosphor-react';

const Ledger = ({ userRole }) => {
  const logic = useLedger();
  const perms = usePermission(userRole, 'ledger'); // 🛡️ SENSOR CCTV
  const [payInput, setPayInput] = useState('');

  if (!perms.read && !perms.loading) return <DeniedUI module="Finance Ledger" />;

  const formatIDR = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num || 0);

  return (
    <div className="w-full">
      {/* 🚀 TAB SWITCHER & SEARCH (Sticky) */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-30 border-b border-zinc-900 space-y-4">
         <div className="flex bg-zinc-900 p-1 rounded-2xl border border-zinc-800 shadow-inner">
            <button 
               onClick={() => logic.setMode('PIUTANG')}
               className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${logic.mode === 'PIUTANG' ? 'bg-emerald-500 text-black shadow-lg' : 'text-zinc-500'}`}
            >
               <ArrowDownLeft size={16} weight="bold"/> Piutang Member
            </button>
            <button 
               onClick={() => logic.setMode('HUTANG')}
               className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${logic.mode === 'HUTANG' ? 'bg-red-600 text-white shadow-lg' : 'text-zinc-500'}`}
            >
               <ArrowUpRight size={16} weight="bold"/> Hutang Supplier
            </button>
         </div>

         <div className="relative">
            <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
            <input 
               type="text" placeholder={`CARI NAMA ${logic.mode}...`} 
               value={logic.searchTerm} onChange={e => logic.setSearchTerm(e.target.value)}
               className="w-full bg-zinc-900 border border-zinc-800 py-3 pl-11 pr-4 rounded-xl text-white outline-none focus:border-amber-500 text-[10px] font-bold uppercase shadow-inner placeholder:text-zinc-700"
            />
         </div>
      </div>

      {/* 📊 LIST DATA */}
      <div className="p-4 space-y-4">
         {logic.loading ? (
            <div className="py-20 text-center animate-pulse text-[8px] font-black uppercase tracking-[0.5em] text-zinc-800">Auditing Vault...</div>
         ) : logic.filteredRecords.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-zinc-800 rounded-[2.5rem]">
               <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest italic">Tidak ada tagihan aktif</p>
            </div>
         ) : logic.filteredRecords.map(item => (
            <div key={item.id} className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-[2.5rem] flex justify-between items-center shadow-xl relative overflow-hidden group transition-all hover:border-amber-500/30">
               <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${logic.mode === 'PIUTANG' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                     <Wallet size={24} weight="duotone" />
                  </div>
                  <div>
                     <h3 className="text-white font-black uppercase text-xs tracking-tight">{item.nama}</h3>
                     <p className="text-[7px] text-zinc-600 font-bold uppercase tracking-widest">{item.id}</p>
                  </div>
               </div>

               <div className="text-right relative z-10">
                  <span className="text-[7px] text-zinc-500 font-bold uppercase block mb-1">Outstanding</span>
                  <span className={`text-sm font-black ${logic.mode === 'PIUTANG' ? 'text-emerald-400' : 'text-red-500'}`}>
                     {formatIDR(item.totalHutang)}
                  </span>
                  
                  {/* 🛡️ IZIN UPDATE: Tombol Update hanya muncul jika diizinkan di Setting */}
                  {perms.update && (
                     <button 
                        onClick={() => { logic.setSelectedRecord(item); logic.setIsPaymentOpen(true); }}
                        className="mt-3 block w-full bg-zinc-950 border border-zinc-800 text-white py-2 rounded-xl text-[8px] font-black uppercase hover:border-amber-500 active:scale-95 transition-all"
                     >
                        Bayar Cicilan
                     </button>
                  )}
               </div>
               
               {/* Background Glow Deco */}
               <div className={`absolute -right-4 -bottom-4 w-24 h-24 blur-[40px] opacity-10 ${logic.mode === 'PIUTANG' ? 'bg-emerald-500' : 'bg-red-600'}`}></div>
            </div>
         ))}
      </div>

      {/* 💳 PAYMENT BOTTOM SHEET (Gaya PWA V8) */}
      {logic.isPaymentOpen && (
         <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10">
               <div className="w-12 h-1 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>
               
               <div className="flex justify-between items-start mb-8">
                  <div>
                     <h2 className="text-white font-black text-sm uppercase flex items-center gap-2">
                        {logic.mode === 'PIUTANG' ? 'Terima Angsuran' : 'Bayar Tagihan'}
                     </h2>
                     <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1.5">{logic.selectedRecord?.nama}</p>
                  </div>
                  <button onClick={() => logic.setIsPaymentOpen(false)} className="text-zinc-600 bg-zinc-900 rounded-full p-2"><X size={18} /></button>
               </div>

               <div className="space-y-6">
                  <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl shadow-inner text-center">
                     <span className="text-[7px] text-zinc-600 font-black uppercase tracking-widest">Sisa Tagihan</span>
                     <div className="text-2xl font-black text-white mt-1.5">{formatIDR(logic.selectedRecord?.totalHutang)}</div>
                  </div>

                  <div className="space-y-2">
                     <label className="text-[8px] font-black text-zinc-500 uppercase px-2">Input Nominal (Rp)</label>
                     <input 
                        autoFocus type="number" placeholder="0" 
                        value={payInput} onChange={e => setPayInput(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 p-5 rounded-2xl text-white font-black text-2xl outline-none focus:border-amber-500 text-center" 
                     />
                  </div>

                  <button 
                     onClick={() => { logic.processPayment(payInput); setPayInput(''); }}
                     className={`w-full py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3 ${logic.mode === 'PIUTANG' ? 'bg-emerald-500 text-black' : 'bg-red-600 text-white'}`}
                  >
                     <CheckCircle size={20} weight="bold"/> Konfirmasi Sinkronisasi
                  </button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default Ledger;
