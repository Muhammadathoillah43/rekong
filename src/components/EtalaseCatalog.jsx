import React from 'react';
import { PencilSimple, Tag } from 'phosphor-react';

const EtalaseCatalog = ({ logic }) => {
  // 💰 Formatter Rupiah Indonesia
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { 
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0 
  }).format(val || 0);

  // 🔍 Logika Pencarian
  const filtered = logic.items.filter(i => 
    (i.nama||'').toUpperCase().includes(logic.searchTerm.toUpperCase()) || 
    (i.sku||'').includes(logic.searchTerm)
  );

  // ⏳ Layar Loading
  if (logic.loading) return (
    <div className="py-20 text-center flex flex-col items-center justify-center gap-4">
       <div className="w-10 h-10 border-4 border-green-500/20 border-t-green-500 rounded-full animate-spin"></div>
       <span className="font-black text-[10px] text-zinc-500 uppercase tracking-[0.4em]">Syncing Shelf...</span>
    </div>
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 px-1">
      {filtered.map((item) => {
        // 🚀 Hitung status stok di dalam loop map
        const isLowStock = (item.stokToko || 0) < 5;
        
        return (
          <div key={item.id} className="relative group active:scale-95 transition-all duration-300">
            
            {/* 💎 KARTU UTAMA (CYBER-LUXURY DESIGN) */}
            <div className={`h-48 rounded-[2rem] border p-4 flex flex-col justify-between overflow-hidden relative shadow-2xl transition-all duration-500
               ${isLowStock 
                  ? 'bg-gradient-to-br from-red-950/20 to-zinc-950 border-red-500/30' 
                  : 'bg-gradient-to-br from-zinc-900/40 to-zinc-950 border-zinc-800 hover:border-green-500/50'
               } backdrop-blur-xl`}
            >
              {/* Efek Cahaya Ambient */}
              <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-[40px] opacity-20 transition-all duration-500 group-hover:opacity-40 ${isLowStock ? 'bg-red-500' : 'bg-green-500'}`}></div>

              {/* Header Kartu: SKU & Tombol Edit */}
              <div className="flex justify-between items-start z-10">
                <span className="px-2 py-0.5 bg-black/40 rounded-lg text-[6px] font-black text-zinc-500 uppercase tracking-widest border border-zinc-800 group-hover:border-green-500/30 group-hover:text-green-500 transition-colors">
                  {item.sku}
                </span>
                <button onClick={() => logic.setSelectedItem(item)} className="p-2 bg-zinc-900/50 rounded-full text-zinc-600 hover:text-white border border-zinc-800 active:bg-green-500 transition-all">
                  <PencilSimple size={14} weight="bold" />
                </button>
              </div>

              {/* Judul Barang */}
              <div className="z-10 mt-2">
                <h3 className="text-[11px] font-black text-white uppercase leading-tight line-clamp-2 tracking-tight group-hover:text-green-400 transition-colors">
                  {item.nama}
                </h3>
              </div>

              {/* Footer: Informasi Stok & Harga */}
              <div className="z-10 space-y-3">
                <div className="flex items-end justify-between border-t border-zinc-800/50 pt-2">
                   <div className="flex flex-col">
                      <p className="text-[6px] font-black text-zinc-500 uppercase tracking-widest">Stok Rak</p>
                      <div className="flex items-baseline gap-1">
                         <span className={`text-lg font-black tracking-tighter ${isLowStock ? 'text-red-500 animate-pulse' : 'text-green-500'}`}>
                            {item.stokToko || 0}
                         </span>
                         <span className="text-[7px] font-bold text-zinc-600 uppercase">{item.satuanKecil || 'Pcs'}</span>
                      </div>
                   </div>
                </div>

                {/* Badge Harga Mewah */}
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl py-2 px-3 flex items-center gap-2 shadow-inner group-hover:bg-amber-500 group-hover:text-black transition-all duration-300">
                   <Tag size={12} weight="fill" className="text-amber-500 group-hover:text-black" />
                   <p className="text-[11px] font-black tracking-tighter">
                      {formatIDR(item.hargaJual)}
                   </p>
                </div>
              </div>

              {/* Peringatan Stok Tipis */}
              {isLowStock && (
                 <div className="absolute top-0 left-0 right-0 bg-red-600 py-0.5 text-center z-20">
                    <span className="text-[6px] font-black text-white uppercase tracking-[0.3em]">Warning: Low Stock</span>
                 </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default EtalaseCatalog;
