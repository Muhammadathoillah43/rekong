import React from 'react';
import { usePromo } from '../hooks/usePromo';
import PromoList from '../components/PromoList';
import PromoFormSheet from '../components/PromoFormSheet';
import { MagnifyingGlass, Megaphone, Plus } from 'phosphor-react';

const PromoManager = () => {
  const logic = usePromo();

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950 relative pb-24 md:pb-0">
      
      {/* 🚀 STICKY GLASS HEADER */}
      <div className="shrink-0 sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-900 px-4 py-5 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-center">
           <div>
              <h1 className="text-xl font-black text-rose-500 uppercase tracking-widest leading-none flex items-center gap-2">
                 <Megaphone weight="fill"/> Marketing
              </h1>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Sistem Otomasi Promo & Diskon</p>
           </div>
           <div className="bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></div>
              <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Engine Active</span>
           </div>
        </div>

        <div className="relative">
          <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} weight="bold" />
          <input 
            type="text" placeholder="CARI NAMA PROMO..." 
            value={logic.searchTerm} onChange={(e) => logic.setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 py-3.5 pl-11 pr-4 rounded-2xl text-white outline-none focus:border-rose-500 text-[10px] font-bold uppercase tracking-widest shadow-inner placeholder:text-zinc-700" 
          />
        </div>
      </div>

      {/* 📦 KATALOG PROMO */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
         <PromoList logic={logic} />
      </div>

      {/* 🚀 FLOATING ACTION BUTTON (FAB) */}
      <button 
         onClick={() => { logic.setSelectedPromo(null); logic.setIsFormOpen(true); }}
         className="fixed bottom-6 right-6 w-14 h-14 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(244,63,94,0.4)] z-40 active:scale-90 transition-transform"
      >
         <Plus weight="bold" size={24} />
      </button>

      {/* 🗂️ BOTTOM SHEET FORM PROMO */}
      {logic.isFormOpen && <PromoFormSheet logic={logic} />}

    </div>
  );
};

export default PromoManager;
