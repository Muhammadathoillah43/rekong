import React, { useState, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

// 📸 KOMPONEN KAMERA HP (LASER SCANNER ENGINE) - ANTI MELAR ✅
const CameraScannerModal = ({ onScan, onClose }) => {
  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");
    const config = { fps: 10, aspectRatio: 1.0 };

    html5QrCode.start(
      { facingMode: "environment" }, 
      config,
      (decodedText) => {
        html5QrCode.stop().then(() => {
          onScan(decodedText);
          onClose();
        }).catch(err => console.log(err));
      },
      (errorMessage) => {}
    ).catch((err) => {
      console.error(err);
      alert("Gagal membuka kamera. Pastikan izin kamera sudah diberikan di Chrome!");
    });

    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(e => console.log(e));
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-md flex flex-col justify-center items-center p-4">
       <div className="w-full max-w-sm bg-zinc-900 border-2 border-amber-500 rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(245,158,11,0.3)] animate-in zoom-in duration-300 relative flex flex-col">
          
          <div className="bg-amber-500 text-black text-center py-3 text-[10px] font-black uppercase tracking-widest relative z-20">
             Arahkan Barcode Ke Tengah
          </div>
          
          {/* 🚀 WADAH KAMERA (SUDAH DIPASANGI KORSET) */}
          <div className="bg-black w-full aspect-square relative overflow-hidden">
             
             {/* KUNCI PERBAIKAN: Memaksa video agar patuh pada ukuran wadah */}
             <div id="reader" className="w-full h-full border-none outline-none [&>video]:w-full [&>video]:h-full [&>video]:object-cover"></div>
             
             {/* 🔥 EFEK LASER MERAH KASIR BUATAN KITA SENDIRI */}
             <div className="absolute top-1/2 left-8 right-8 h-[2px] bg-red-500 shadow-[0_0_15px_5px_rgba(239,68,68,0.6)] animate-[pulse_1s_ease-in-out_infinite] z-50 pointer-events-none -translate-y-1/2"></div>
             
             {/* Sudut-sudut pembidik ala Sci-Fi */}
             <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-amber-500 z-40 pointer-events-none"></div>
             <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-amber-500 z-40 pointer-events-none"></div>
             <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-amber-500 z-40 pointer-events-none"></div>
             <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-amber-500 z-40 pointer-events-none"></div>
          </div>
          
       </div>
       <button onClick={onClose} className="mt-8 bg-red-600 text-white font-black px-8 py-3 rounded-full uppercase tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.5)] active:scale-90 transition-all">
          Batal Scan
       </button>
    </div>
  );
};

// 🖥️ KOMPONEN UTAMA KATALOG
const KasirCatalog = ({ logic, cartIconRef, onFly, totals }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false); 

  return (
    <div className={`w-full md:w-[60%] flex-col border-r border-zinc-900 min-h-0 relative ${logic.activeTab === 'CATALOG' ? 'flex' : 'hidden md:flex'}`}>
      
      {/* 📸 MODAL KAMERA */}
      {isCameraOpen && (
         <CameraScannerModal 
            onClose={() => setIsCameraOpen(false)} 
            onScan={(text) => logic.handleScanBarcode(text)} 
         />
      )}

      <div className="shrink-0 bg-zinc-950 p-4 border-b border-zinc-900 z-10 shadow-sm flex flex-col gap-3">
         <div className="flex items-center justify-between gap-2">
            
            <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden p-1 shadow-inner cursor-pointer" onClick={() => logic.setSourceGudang(!logic.sourceGudang)}>
               <div className={`px-3 py-2 flex items-center gap-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${!logic.sourceGudang ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-500'}`}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                  <span className="hidden sm:inline">Etalase</span>
               </div>
               <div className={`px-3 py-2 flex items-center gap-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${logic.sourceGudang ? 'bg-red-600 text-white shadow-md' : 'text-zinc-500'}`}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 8l-9-4-9 4m18 0l-9 4m9-4v8l-9 4m-9-12l9 4m-9-4v8l9 4m0-8v8"/></svg>
                  <span className="hidden sm:inline">Gudang</span>
               </div>
            </div>

            <div className="flex items-center gap-1.5">
               {/* 📸 IKON SCAN KAMERA HP */}
               <button onClick={() => setIsCameraOpen(true)} className="h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500 transition-all active:scale-90 shadow-lg">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 7V5a2 2 0 012-2h2m14 4V5a2 2 0 00-2-2h-2m-14 14v2a2 2 0 002 2h2m14-4v2a2 2 0 01-2 2h-2"/><circle cx="12" cy="12" r="3"/></svg>
               </button>

               {/* 🔍 IKON SEARCH (F2) */}
               <button onClick={() => setIsSearchOpen(!isSearchOpen)} className={`h-10 px-3 border rounded-xl flex items-center justify-center gap-2 transition-all active:scale-90 ${isSearchOpen ? 'bg-amber-500 text-black border-amber-500 shadow-lg' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-amber-500'}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                  <span className="hidden sm:inline text-[8px] font-black uppercase tracking-widest opacity-60">F2</span>
               </button>

               <button onClick={() => logic.setViewMode('HISTORY')} className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-zinc-400 hover:text-amber-500 active:scale-90">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
               </button>

               <div ref={cartIconRef} onClick={() => logic.setActiveTab('CART')} className="h-10 bg-amber-500 border border-amber-400 rounded-xl flex items-center justify-center px-2.5 gap-2 text-black shadow-lg shadow-amber-500/30 cursor-pointer active:scale-95 transition-all relative group">
                  <div className="flex flex-col items-end leading-none hidden sm:flex border-r border-amber-600/30 pr-2 mr-0.5">
                     <span className="text-[6px] font-black uppercase tracking-[0.2em]">{logic.totalItemQty} ITEM</span>
                     <span className="text-[10px] font-black tracking-tighter">Rp {totals.grandTotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="relative flex items-center justify-center">
                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6zM3 6h18M16 10a4 4 0 01-8 0"/></svg>
                     <span className="absolute -top-2 -right-3 bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full border border-black sm:hidden">{logic.totalItemQty}</span>
                  </div>
                  <span className="absolute -bottom-6 bg-black text-amber-500 text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">F1 : Bayar</span>
               </div>
            </div>
         </div>

         {isSearchOpen && (
            <div className="animate-in slide-in-from-top-2 fade-in duration-200 mt-1">
               <input 
                  id="search-kasir" autoFocus type="text" 
                  placeholder="SCAN BARCODE ATAU KETIK..." 
                  value={logic.searchCatalog} 
                  onChange={(e) => logic.setSearchCatalog(e.target.value)} 
                  onKeyDown={(e) => {
                     if (e.key === 'Enter') {
                        logic.handleScanBarcode(e.target.value);
                     }
                  }}
                  className="w-full bg-zinc-900/80 border border-amber-500/50 p-3 rounded-xl text-white text-[10px] font-bold outline-none uppercase tracking-widest shadow-inner placeholder:text-amber-500/30" 
               />
            </div>
         )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 content-start scrollbar-hide pb-24 md:pb-6">
        {logic.barangList.filter(b => (b.nama||'').toUpperCase().includes(logic.searchCatalog.toUpperCase()) || (b.sku||'').includes(logic.searchCatalog.toUpperCase())).map(b => {
          const stokFisik = logic.sourceGudang ? (Number(b.stokGudang)||0) : (Number(b.stokToko)||0);
          const hrgBasePcs = Number(b.hargaJual) || 0;
          const uomOptions = [];
          if (b.tipeUom === '3_LEVEL') {
             if(b.satuanBesar) uomOptions.push({ nama: b.satuanBesar, m: logic.getMultiplier(b, b.satuanBesar) });
             if(b.satuanTengah) uomOptions.push({ nama: b.satuanTengah, m: logic.getMultiplier(b, b.satuanTengah) });
             if(b.satuanKecil) uomOptions.push({ nama: b.satuanKecil, m: logic.getMultiplier(b, b.satuanKecil) });
          } else {
             if(b.satuanBesar) uomOptions.push({ nama: b.satuanBesar, m: logic.getMultiplier(b, b.satuanBesar) });
             if(b.satuanKecil) uomOptions.push({ nama: b.satuanKecil, m: logic.getMultiplier(b, b.satuanKecil) });
          }
          if (uomOptions.length === 0) uomOptions.push({ nama: 'PCS', m: 1 });

          return (
            <div key={b.id} className={`bg-zinc-950 border p-4 rounded-2xl shadow-lg flex flex-col justify-between h-auto gap-3 group transition-all ${logic.sourceGudang ? 'border-red-900/30 hover:border-red-500/50' : 'border-zinc-800 hover:border-amber-500/50'}`}>
               <div>
                  <div className="flex justify-between items-start mb-2">
                     <p className="text-[8px] text-zinc-500 font-black tracking-widest">{b.sku}</p>
                     <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase ${stokFisik < 5 ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-zinc-900 text-zinc-400 border-zinc-700'}`}>
                        {logic.sourceGudang ? 'WH' : 'STR'}: {stokFisik}
                     </span>
                  </div>
                  <h3 className="text-[11px] font-black text-white uppercase leading-tight line-clamp-2">{b.nama}</h3>
               </div>

               <div className="flex flex-col gap-1 mt-1">
                  {uomOptions.map(opt => {
                     let hargaVarian = hrgBasePcs * opt.m; 
                     if (logic.sourceGudang && opt.m > 1) {
                        const hppPcs = Number(b.lastHpp) || 0;
                        hargaVarian = hppPcs * opt.m;
                     }
                     const isHabis = stokFisik < opt.m;

                     return (
                        <button key={opt.nama} disabled={isHabis} onClick={(e) => onFly(e, b, opt.nama)} className={`flex justify-between items-center p-2 rounded-xl border transition-all active:scale-95 ${isHabis ? 'bg-zinc-900/20 border-zinc-900 opacity-30 cursor-not-allowed' : (logic.sourceGudang ? 'bg-red-950/20 border-red-900/30 hover:bg-red-900/50' : 'bg-zinc-900/50 border-zinc-800 hover:bg-amber-500/20 hover:border-amber-500')}`}>
                           <div className="flex flex-col items-start">
                              <span className={`text-[10px] font-black uppercase ${isHabis ? 'text-zinc-600' : 'text-white'}`}>{opt.nama}</span>
                              {opt.m > 1 && <span className={`text-[6px] uppercase tracking-widest mt-0.5 ${logic.sourceGudang ? 'text-red-400' : 'text-amber-500/70'}`}>Isi {opt.m}</span>}
                           </div>
                           <span className={`text-[11px] font-black tracking-tighter ${logic.sourceGudang ? 'text-red-400' : 'text-amber-500'}`}>Rp {hargaVarian.toLocaleString('id-ID')}</span>
                        </button>
                     )
                  })}
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default KasirCatalog;
