import React from 'react';

const OpnameCart = ({ logic }) => {
  const parseNumber = (val) => val.replace(/\D/g, '');

  return (
    <div className={`w-full md:w-[60%] flex-col bg-zinc-900/10 min-h-0 relative ${logic.activeTab === 'CART' ? 'flex' : 'hidden md:flex'}`}>
      <div className="absolute top-4 right-6 text-[3rem] font-black text-white/[0.02] italic pointer-events-none hidden md:block uppercase tracking-tighter">AUDIT</div>
      
      <div className="shrink-0 p-5 md:p-6 border-b border-zinc-800/50 z-10">
         <label className="text-[8px] text-zinc-500 uppercase font-black mb-1 block">Nama Petugas Auditor / Checker</label>
         <input type="text" placeholder="NAMA AUDITOR..." value={logic.auditorName} onChange={e => logic.setAuditorName(e.target.value)} disabled={logic.isProcessing} className="w-full bg-zinc-950 border border-zinc-800 text-amber-500 p-3 rounded-lg focus:border-amber-500 outline-none text-[11px] uppercase font-bold shadow-inner" />
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 p-5 md:p-6 pb-24 scrollbar-hide z-10">
        {logic.cart.length === 0 ? (
           <div className="h-full flex items-center justify-center opacity-20"><p className="text-[10px] font-black uppercase tracking-[0.4em]">Belum Ada Barang</p></div>
        ) : logic.cart.map(item => {
          const varQty = item.stokFisik !== '' ? (Number(item.stokFisik) - item.stokSistem) : 0;
          const isMinus = varQty < 0;
          const isPlus = varQty > 0;

          return (
            <div key={item.id} className="bg-zinc-950 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-3 shadow-xl">
              <div className="flex justify-between items-start">
                <div className="flex-1 truncate pr-4"><p className="text-[10px] font-bold text-white uppercase">{item.nama}</p><p className="text-[8px] text-zinc-500 mt-1">{item.sku}</p></div>
                <button onClick={() => logic.setCart(logic.cart.filter(x=>x.id!==item.id))} className="text-zinc-600 hover:text-red-500"></button>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-2">
                 {/* SOP 1: BLIND COUNT (Sistem disembunyikan sampai fisik diisi) */}
                 <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800 flex flex-col justify-center items-center">
                    <span className="text-[7px] text-zinc-500 font-black uppercase tracking-widest mb-1">Stok Komputer</span>
                    {item.stokFisik === '' ? (
                       <span className="text-[10px] font-black text-zinc-600 bg-zinc-900 px-2 py-1 rounded"> TERKUNCI</span>
                    ) : (
                       <span className="text-sm font-black text-blue-500">{item.stokSistem}</span>
                    )}
                 </div>
                 <div>
                    <label className="text-[7px] text-zinc-500 uppercase font-black block mb-1 text-center">Fisik Lapangan</label>
                    <input type="text" inputMode="numeric" placeholder="Hitung..." value={item.stokFisik ? item.stokFisik.toLocaleString('id-ID') : (item.stokFisik === 0 ? '0' : '')} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, stokFisik: parseNumber(e.target.value)}:x))} className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-amber-500 text-center text-sm font-black outline-none focus:border-amber-500 shadow-inner" />
                 </div>
              </div>

              {/* VARIANCE & REASON CODES */}
              {item.stokFisik !== '' && (
                 <div className={`mt-2 p-3 rounded-xl border animate-in fade-in slide-in-from-top-2 ${isMinus ? 'bg-red-950/20 border-red-900/50' : isPlus ? 'bg-amber-950/20 border-amber-900/50' : 'bg-green-950/20 border-green-900/50'}`}>
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Selisih (Variance)</span>
                       <span className={`text-sm font-black ${isMinus ? 'text-red-500' : isPlus ? 'text-amber-500' : 'text-green-500'}`}>{varQty > 0 ? `+${varQty}` : varQty}</span>
                    </div>

                    {/* SOP 2: ALASAN (Hanya muncul jika ada selisih) */}
                    {(isMinus || isPlus) && (
                       <div>
                          <label className="text-[7px] uppercase font-black mb-1 block text-zinc-400 mt-2">Tag Alasan Penyesuaian</label>
                          <select value={item.reason} onChange={e=>logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, reason: e.target.value}:x))} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-[8px] text-white font-black uppercase outline-none">
                             <option value="">-- PILIH ALASAN --</option>
                             {isMinus && <option value="SHRINKAGE (Hilang)">Shrinkage (Hilang/Susut)</option>}
                             {isMinus && <option value="DAMAGED (Rusak)">Damaged (Rusak/Cacat)</option>}
                             {isMinus && <option value="EXPIRED (Kedaluwarsa)">Expired (Kedaluwarsa)</option>}
                             {isPlus && <option value="FOUND (Ditemukan)">Found (Ditemukan Fisik)</option>}
                             {isPlus && <option value="SURPLUS (Kelebihan/Salah Catat)">Surplus (Kelebihan Data)</option>}
                          </select>
                       </div>
                    )}
                 </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="shrink-0 bg-zinc-950 border-t border-zinc-800 p-5 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-20">
         <button onClick={logic.handleExecute} disabled={logic.isProcessing} className="w-full py-4 bg-amber-500 text-black rounded-xl font-black text-[11px] uppercase tracking-[0.3em] hover:bg-amber-400 active:scale-95 transition-all shadow-xl">SELESAIKAN OPNAME</button>
      </div>
    </div>
  );
};
export default OpnameCart;
