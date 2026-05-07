import React from 'react';
import { MagnifyingGlass, ShoppingBag } from 'phosphor-react';

const KasirCatalog = ({ logic, cartIconRef, onFly }) => {
  const filteredItems = (logic.barangList || []).filter(b => 
    (b.nama||'').toUpperCase().includes((logic.searchCatalog||'').toUpperCase()) || 
    (b.sku||'').includes((logic.searchCatalog||'').toUpperCase())
  );

  return (
    <div className="w-full flex flex-col">
      {/* 🔍 SEARCH & CART BADGE */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-20 border-b border-zinc-900 flex items-center gap-3">
         <div className="relative flex-1">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16}/>
            <input 
               type="text" placeholder="CARI BARANG..." 
               value={logic.searchCatalog} onChange={(e) => logic.setSearchCatalog(e.target.value)} 
               className="w-full bg-zinc-900 border border-zinc-800 p-3 pl-10 rounded-2xl text-white text-xs outline-none focus:border-amber-500" 
            />
         </div>
         <div ref={cartIconRef} onClick={() => logic.setActiveTab('CART')} className="h-12 px-5 bg-amber-500 rounded-2xl flex items-center gap-2 text-black shadow-lg active:scale-95 transition-all relative">
            <ShoppingBag size={20} weight="fill" />
            <span className="font-black text-sm">{logic.totalItemQty || 0}</span>
         </div>
      </div>

      {/* 📦 GRID BARANG */}
      <div className="p-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredItems.map(b => (
          <div key={b.id} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-[2.5rem] flex flex-col gap-4 shadow-xl">
             <div className="flex justify-between items-start">
                <span className="text-[7px] text-zinc-600 font-bold tracking-widest uppercase truncate pr-2">{b.sku || 'NO-SKU'}</span>
                <span className="text-[7px] font-black px-2 py-0.5 rounded-full border border-zinc-800 text-zinc-500">
                   STK: {Number(b.stokGudang || 0)}
                </span>
             </div>
             <h3 className="text-white font-black uppercase text-[10px] leading-tight line-clamp-2 h-8">{b.nama || 'TANPA NAMA'}</h3>
             
             <div className="flex flex-col gap-2">
                {/* TOMBOL ECER (AMBIL DARI RAK) */}
                <button onClick={(e) => onFly(e, b, b.satuanKecil || 'PCS')} className="p-3 rounded-xl border border-zinc-800 bg-zinc-950 flex justify-between items-center active:scale-95 transition-all">
                   <div className="flex flex-col items-start">
                      <span className="text-[8px] font-black text-zinc-500 uppercase">{b.satuanKecil || 'PCS'}</span>
                      <span className="text-[6px] text-zinc-600 uppercase font-bold">Via Rak</span>
                   </div>
                   <span className="text-[10px] font-black text-amber-500">
                      Rp {(Number(b.hargaJual) || 0).toLocaleString('id-ID')}
                   </span>
                </button>

                {/* TOMBOL DUS (AMBIL DARI GUDANG) */}
                {b.satuanBesar && (
                  <button onClick={(e) => onFly(e, b, b.satuanBesar)} className="p-3 rounded-xl border border-blue-900/30 bg-blue-900/10 flex justify-between items-center active:scale-95 transition-all">
                     <div className="flex flex-col items-start">
                        <span className="text-[8px] font-black text-blue-400 uppercase">{b.satuanBesar}</span>
                        <span className="text-[6px] text-blue-500/50 uppercase font-bold">Via Gudang</span>
                     </div>
                     <span className="text-[10px] font-black text-blue-400">
                        Rp {(Number(b.hargaJualGrosirStandar) || 0).toLocaleString('id-ID')}
                     </span>
                  </button>
                )}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KasirCatalog;
