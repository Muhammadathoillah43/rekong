import React from 'react';
import { PencilSimple, Trash, Tag, Gift, Power } from 'phosphor-react';

const PromoList = ({ logic }) => {
  const filtered = logic.promos.filter(p => (p.namaPromo||'').toUpperCase().includes(logic.searchTerm.toUpperCase()));

  if (logic.loading) return <div className="py-20 text-center animate-pulse text-zinc-800 text-[8px] font-black uppercase tracking-[0.5em]">Loading Promo Engine...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filtered.map(promo => {
        const isAktif = promo.status === 'AKTIF';
        
        return (
          <div key={promo.id} className={`relative rounded-[2rem] p-5 border transition-all duration-300 shadow-xl overflow-hidden group
             ${isAktif ? 'bg-gradient-to-br from-zinc-900 to-zinc-950 border-rose-500/40 hover:border-rose-500 shadow-rose-500/5' : 'bg-zinc-950 border-zinc-800 opacity-70 grayscale hover:grayscale-0'}`}
          >
            {/* Glow Latar Belakang */}
            {isAktif && <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-500 blur-[50px] opacity-10"></div>}

            <div className="flex justify-between items-start z-10 relative">
               <div className={`px-2.5 py-1 rounded-lg text-[7px] font-black uppercase tracking-widest flex items-center gap-1 ${promo.tipePromo === 'BUY_X_GET_Y' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'}`}>
                  {promo.tipePromo === 'BUY_X_GET_Y' ? <Gift weight="fill"/> : <Tag weight="fill"/>}
                  {promo.tipePromo.replace(/_/g, ' ')}
               </div>
               
               <div className="flex gap-2">
                  <button onClick={() => logic.togglePromoStatus(promo.id, promo.status)} className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${isAktif ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'bg-zinc-800 text-zinc-500'}`}><Power weight="bold" size={14}/></button>
                  <button onClick={() => { logic.setSelectedPromo(promo); logic.setIsFormOpen(true); }} className="w-7 h-7 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 hover:text-white border border-zinc-800"><PencilSimple weight="bold" size={12}/></button>
               </div>
            </div>

            <div className="mt-4 z-10 relative">
               <h3 className="text-sm font-black text-white uppercase leading-tight line-clamp-2">{promo.namaPromo}</h3>
               <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1 line-clamp-1">Target: {promo.targetBarangNama || 'Semua Barang'}</p>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-800/50 flex justify-between items-end z-10 relative">
               <div className="flex flex-col">
                  <span className="text-[6px] font-black text-zinc-500 uppercase tracking-widest">Syarat & Ketentuan</span>
                  <span className="text-[10px] font-black text-zinc-300">Min. Beli {promo.syaratQty} Pcs</span>
               </div>
               <button onClick={() => logic.deletePromo(promo.id)} className="text-red-900 hover:text-red-500 transition-colors"><Trash weight="fill" size={16}/></button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PromoList;
