import React from 'react';
import { useEtalase } from '../hooks/useEtalase';
import EtalaseCatalog from '../components/EtalaseCatalog';
import EtalaseReceiver from '../components/EtalaseReceiver';
import { MagnifyingGlass, Storefront, Plus } from 'phosphor-react';

const Etalase = () => {
  const logic = useEtalase();

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950 relative pb-24 md:pb-0">
      
      {/* 🚀 STICKY GLASS HEADER */}
      <div className="shrink-0 sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-900 px-4 py-5 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-center">
           <div>
              <h1 className="text-xl font-black text-green-500 uppercase tracking-widest leading-none flex items-center gap-2">
                 <Storefront weight="fill"/> Front Store
              </h1>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Live Shelf Inventory</p>
           </div>
           <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
              <div className="px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                 <div className="w-1 h-1 bg-green-500 rounded-full animate-ping"></div>
                 Monitoring Aktif
              </div>
           </div>
        </div>

        <div className="relative">
          <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} weight="bold" />
          <input 
            type="text" placeholder="CARI BARANG DI RAK..." 
            value={logic.searchTerm} onChange={(e) => logic.setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 py-3.5 pl-11 pr-4 rounded-2xl text-white outline-none focus:border-green-500 text-[10px] font-bold uppercase tracking-widest shadow-inner placeholder:text-zinc-700" 
          />
        </div>
      </div>

      {/* 📦 KATALOG RAK */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
         <EtalaseCatalog logic={logic} />
      </div>

      {/* 🚀 FLOATING ACTION BUTTON (FAB) */}
      <button 
         onClick={() => logic.setIsReceiverOpen(true)}
         className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 text-black rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(34,197,94,0.4)] z-40 active:scale-90 transition-transform"
      >
         <Plus weight="bold" size={24} />
      </button>

      {/* 🗂️ BOTTOM SHEET RECEIVER / ADJUSTER */}
      {logic.isReceiverOpen || logic.selectedItem ? <EtalaseReceiver logic={logic} /> : null}

    </div>
  );
};

export default Etalase;
