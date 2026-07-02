import React from 'react';
import SearchInput from './common/SearchInput';
import { filterByNameOrSku } from '../utils/search';

const OpnamePicker = ({ logic }) => {
  if (logic.activeTab !== 'PICKER' && window.innerWidth < 768) return null;

  return (
    <div className="w-full md:w-1/3 flex flex-col border-r border-zinc-900 bg-zinc-950">
      <div className="p-4 space-y-4">
         <div className="flex bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
            <button onClick={()=>logic.setLocationMode('GUDANG')} className={`flex-1 py-2 text-[8px] font-black uppercase rounded-xl transition-all ${logic.locationMode==='GUDANG'?'bg-amber-500 text-black shadow-lg':'text-zinc-500'}`}>VAULT</button>
            <button onClick={()=>logic.setLocationMode('ETALASE')} className={`flex-1 py-2 text-[8px] font-black uppercase rounded-xl transition-all ${logic.locationMode==='ETALASE'?'bg-amber-500 text-black shadow-lg':'text-zinc-500'}`}>RAK TOKO</button>
         </div>
         <SearchInput value={logic.searchPicker} onChange={logic.setSearchPicker} placeholder="CARI ASET..." />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 scrollbar-hide">
         {filterByNameOrSku(logic.barangList, logic.searchPicker).map(b => {
            const isAdded = logic.cart.some(x => x.id === b.id);
            return (
               <div key={b.id} onClick={() => logic.addToCart(b)} className={`p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${isAdded ? 'bg-amber-500/10 border-amber-500' : 'bg-zinc-900/50 border-zinc-800 hover:border-amber-500/50'}`}>
                  <div>
                     <p className="text-[10px] font-black text-white uppercase">{b.nama}</p>
                     <p className="text-[7px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">{b.sku}</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-black ${isAdded ? 'bg-amber-500 border-amber-500 text-black' : 'border-zinc-700 text-zinc-500'}`}>
                     {isAdded ? '✓' : '+'}
                  </div>
               </div>
            );
         })}
      </div>
      
      <div className="md:hidden p-4 bg-zinc-950 border-t border-zinc-900">
         <button onClick={()=>logic.setActiveTab('CART')} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg">Lanjut Hitung ({logic.cart.length})</button>
      </div>
    </div>
  );
};

export default OpnamePicker;
