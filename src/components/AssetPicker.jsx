import React, { useState } from 'react'; // 👈 PASTIKAN HURUF 'import' KECIL SEMUA
import { Plus, CheckCircle } from 'phosphor-react';

const AssetPicker = ({ logic }) => {
  // 🚀 LIMITER AGAR BROWSER TIDAK NGEHANG (Lazy Loading)
  const [visibleCount, setVisibleCount] = useState(15);

  // 🛡️ Safety Guard
  if (!logic || !logic.barangList) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-950">
        <div className="w-8 h-8 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  // 🚀 DETEKSI SCROLL JARI BAPAK
  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    // Jika scroll hampir mentok bawah, tambah 10 barang lagi
    if (scrollHeight - scrollTop <= clientHeight + 150) {
      if (visibleCount < logic.barangList.length) {
        setVisibleCount(prev => prev + 10); 
      }
    }
  };

  const searchTerm = (logic.searchPicker || "").toUpperCase();
  const filtered = logic.barangList.filter(b => 
    (b.nama || '').toUpperCase().includes(searchTerm) || 
    (b.sku || '').toUpperCase().includes(searchTerm)
  );

  // 🔥 POTONG ARRAY BARANG SESUAI LIMIT! INI YANG BIKIN ANTI-HANG!
  const displayedItems = filtered.slice(0, visibleCount);
  
  const isPO = logic.transactionMode === 'PO';

  return (
    <div 
      className="flex-1 overflow-y-auto p-4 scrollbar-hide bg-zinc-900/10 pb-32 overscroll-contain"
      onScroll={handleScroll} // 👈 Pasang sensornya di sini
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
        {displayedItems.map((b) => {
          const isAdded = logic.cart.some(x => x.id === b.id);
          
          // 🎨 DYNAMIC THEME (Blue for PO, Amber for Inbound)
          const bgAdded = isPO 
            ? 'bg-blue-600 border-blue-400 shadow-[0_15px_40px_rgba(37,99,235,0.3)]' 
            : 'bg-amber-500 border-amber-400 shadow-[0_15px_40px_rgba(245,158,11,0.3)]';
          const glowHover = isPO ? 'hover:border-blue-500/50' : 'hover:border-amber-500/50';
          const textHover = isPO ? 'group-hover:text-blue-400' : 'group-hover:text-amber-500';
          const btnHover = isPO 
            ? 'group-hover:bg-blue-500 group-hover:text-white group-hover:border-blue-400' 
            : 'group-hover:bg-amber-500 group-hover:text-black group-hover:border-amber-400';
          const txtColorAdded = isPO ? 'text-blue-500' : 'text-amber-500';

          return (
            <div 
              key={b.id} 
              onClick={() => { 
                if (isAdded) logic.setCart(logic.cart.filter(x => x.id !== b.id));
                else logic.addToCart(b);
              }} 
              className={`relative h-44 rounded-[2.5rem] border transition-all duration-500 cursor-pointer group active:scale-95 overflow-hidden
                ${isAdded ? bgAdded : `bg-zinc-950 border-zinc-800 ${glowHover} shadow-xl shadow-black`}`}
            >
               {/* 📌 DEKORASI NOMOR SKU */}
               <div className={`absolute top-4 left-4 text-[7px] font-black tracking-widest px-2.5 py-0.5 rounded-full z-10
                  ${isAdded ? 'bg-black/20 text-white' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>
                  {b.sku}
               </div>

               {/* 🌟 EFEK GLOW LATAR */}
               <div className={`absolute -bottom-10 -left-10 w-24 h-24 rounded-full blur-[40px] opacity-10 transition-all duration-500 group-hover:opacity-30 ${isAdded ? 'bg-black' : (isPO ? 'bg-blue-500' : 'bg-amber-500')}`}></div>

               <div className="p-5 flex flex-col justify-between h-full relative z-10">
                  <div className="mt-5">
                    <h3 className={`text-[10px] font-black uppercase leading-tight line-clamp-2 transition-colors duration-300 ${isAdded ? 'text-white' : `text-white ${textHover}`}`}>
                       {b.nama}
                    </h3>
                  </div>

                  <div className={`flex justify-between items-end border-t pt-3 transition-colors duration-300 ${isAdded ? 'border-white/20' : 'border-zinc-800/80 group-hover:border-zinc-700'}`}>
                     <div className="flex flex-col">
                        <span className={`text-[6px] font-black uppercase tracking-widest ${isAdded ? 'text-white/60' : 'text-zinc-500'}`}>HPP Modal</span>
                        <span className={`text-[11px] font-black tracking-tighter ${isAdded ? 'text-white' : 'text-zinc-300'}`}>
                           Rp {(Number(b.lastHpp)||0).toLocaleString('id-ID')}
                        </span>
                     </div>

                     {/* TOMBOL PINTAR (TOGGLE) */}
                     <div className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-lg border-2
                        ${isAdded 
                           ? `bg-black ${txtColorAdded} border-black animate-in zoom-in-50` 
                           : `bg-zinc-900 text-zinc-500 border-zinc-800 ${btnHover}`
                        }`}
                     >
                        {isAdded ? <CheckCircle size={20} weight="fill" /> : <Plus size={18} weight="bold" />}
                     </div>
                  </div>
               </div>

               {/* Efek Garis Menyala */}
               {isAdded && (
                  <div className={`absolute inset-0 rounded-[2.5rem] ring-4 animate-pulse ${isPO ? 'ring-blue-400/30' : 'ring-amber-400/30'}`}></div>
               )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AssetPicker;
