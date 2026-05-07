import React from 'react';
import { PencilSimple, Trash, Tag, Gift, Power } from 'phosphor-react';

const PromoList = ({ logic, perms }) => {
  const filtered = (logic.promos || []).filter(p => (p.namaPromo||'').toUpperCase().includes((logic.searchTerm||'').toUpperCase()));

  if (logic.loading) return <div className="py-20 text-center animate-pulse text-zinc-800 text-[8px] font-black uppercase tracking-[0.5em]">Initiating Marketing Engine...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filtered.map(promo => {
        const isAktif = promo.status === 'AKTIF';
        
        return (
          <div key={promo.id} className={`relative rounded-[2.5rem] p-6 border transition-all duration-300 shadow-xl overflow-hidden
             ${isAktif ? 'bg-zinc-900/40 border-rose-500/30' : 'bg-zinc-950 border-zinc-900 opacity-60 grayscale'}`}
          >
            {isAktif && <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-500 blur-[60px] opacity-10"></div>}

            <div className="flex justify-between items-start relative z-10">
               <div className={`px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest flex items-center gap-1.5 border ${promo.tipePromo === 'BUY_X_GET_Y' ? 'bg-blue-900/20 text-blue-400 border-blue-800/30' : 'bg-amber-900/20 text-amber-500 border-amber-800/30'}`}>
                  {promo.tipePromo === 'BUY_X_GET_Y' ? <Gift weight="fill" size={10}/> : <Tag weight="fill" size={10}/>}
                  {promo.tipePromo.replace(/_/g, ' ')}
               </div>
               
               {/*  IZIN UPDATE: Saklar & Edit hanya muncul jika diizinkan */}
               {perms.update && (
                  <div className="flex gap-2">
                     <button onClick={() => logic.togglePromoStatus(promo.id, promo.status)} className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${isAktif ? 'bg-rose-500 text-white shadow-lg' : 'bg-zinc-800 text-zinc-500'}`}><Power weight="bold" size={16}/></button>
                     <button onClick={() => { logic.setSelectedPromo(promo); logic.setIsFormOpen(true); }} className="w-8 h-8 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-zinc-500 active:scale-90"><PencilSimple weight="bold" size={14}/></button>
                  </div>
               )}
            </div>

            <div className="mt-6 relative z-10">
               <h3 className="text-sm font-black text-white uppercase leading-tight tracking-tight">{promo.namaPromo}</h3>
               <div className="mt-2 flex flex-col gap-1">
                  <span className="text-[8px] text-zinc-500 font-bold uppercase">Target Penjualan:</span>
                  <span className="text-[10px] text-amber-400 font-black uppercase">{promo.targetBarangNama || 'SEMUA ASET'}</span>
               </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-800/50 flex justify-between items-end relative z-10">
               <div className="flex flex-col gap-1">
                  <span className="text-[6px] font-black text-zinc-600 uppercase tracking-widest text-center">Reward System</span>
                  <div className="bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 shadow-inner">
                     <span className="text-[10px] font-black text-zinc-300">Min. Beli {promo.syaratQty} Pcs</span>
                  </div>
               </div>
               
               {/*  IZIN DELETE: Tombol hapus hanya muncul jika diizinkan */}
               {perms.delete && (
                  <button onClick={() => logic.deletePromo(promo.id)} className="w-10 h-10 flex items-center justify-center text-zinc-800 hover:text-red-500 transition-colors"><Trash weight="fill" size={20}/></button>
               )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PromoList;
