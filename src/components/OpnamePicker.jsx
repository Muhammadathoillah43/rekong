import React from 'react';

const OpnamePicker = ({ logic }) => (
  <div className={`w-full md:w-[40%] flex-col border-r border-zinc-900 min-h-0 relative ${logic.activeTab === 'PICKER' ? 'flex' : 'hidden md:flex'}`}>
    
    <div className="shrink-0 bg-zinc-950 p-4 md:p-6 border-b border-zinc-900 z-10 shadow-sm">
       {/* SAKLAR ISOLASI LOKASI (SOP 3) */}
       <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 mb-4 shadow-inner">
          <button onClick={()=>logic.setLocationMode('GUDANG')} className={`flex-1 py-2 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${logic.locationMode==='GUDANG'?'bg-amber-500 text-black shadow-md':'text-zinc-500'}`}>Gudang Vault</button>
          <button onClick={()=>logic.setLocationMode('ETALASE')} className={`flex-1 py-2 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${logic.locationMode==='ETALASE'?'bg-amber-500 text-black shadow-md':'text-zinc-500'}`}>Toko / Etalase</button>
       </div>
       
       <input type="text" placeholder={`CARI ASET DI ${logic.locationMode}...`} value={logic.searchPicker} onChange={(e) => logic.setSearchPicker(e.target.value)} className="w-full bg-transparent border-b border-zinc-800 pb-2 text-white text-[11px] font-bold outline-none focus:border-amber-500 uppercase tracking-widest" />
    </div>

    <div className="flex-1 overflow-y-auto space-y-3 p-4 pb-24 md:p-6 scrollbar-hide">
      {logic.barangList.filter(b => (b.nama||'').toUpperCase().includes(logic.searchPicker.toUpperCase())).map(b => {
        const isAdded = logic.cart.some(x => x.id === b.id);
        
        return (
          <div 
             key={b.id} 
             onClick={() => logic.addToCart(b)} 
             className={`p-4 border-l-2 ${isAdded ? 'border-amber-500 bg-amber-900/10' : 'border-zinc-800 bg-zinc-900/20 hover:border-amber-500 cursor-pointer'} transition-all flex justify-between items-center group rounded-r-xl shadow-sm relative overflow-hidden`}
          >
            <div className="truncate pr-2">
               <p className="text-[9px] font-black text-amber-500/60 mb-1">{b.sku}</p>
               <p className="text-xs font-bold text-zinc-300 group-hover:text-white uppercase">{b.nama}</p>
            </div>
            
            {isAdded ? (
               <div className="text-[8px] font-black text-amber-500 border border-amber-500/50 px-2 py-1 rounded-lg tracking-widest shadow-[0_0_10px_rgba(245,158,11,0.2)]">DIAUDIT ✓</div>
            ) : (
               <div className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 group-hover:text-amber-500">+</div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

export default OpnamePicker;
