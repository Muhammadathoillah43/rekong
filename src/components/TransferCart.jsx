import React, { useState } from 'react';
import { X, Storefront, Truck, CheckCircle, TrendUp, Tag } from 'phosphor-react';

const TransferCart = ({ logic }) => {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const parseNumber = (val) => String(val).replace(/\D/g, '');

  return (
    <div className="flex-1 w-full h-full flex flex-col bg-zinc-950 relative overflow-hidden">
      
      {/* 📌 HEADER MODE SWITCHER */}
      <div className="shrink-0 bg-zinc-950 border-b border-zinc-900 p-4 z-10 sticky top-0 shadow-lg">
        <div className="flex bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 max-w-lg mx-auto shadow-inner">
           <button onClick={()=>logic.setTransferMode('ETALASE')} className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 ${logic.transferMode==='ETALASE' ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.2)]' : 'text-zinc-500 hover:text-white hover:bg-zinc-800'}`}>
              <Storefront weight="fill" size={16}/> Pecah Etalase
           </button>
           <button onClick={()=>logic.setTransferMode('CABANG')} className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 ${logic.transferMode==='CABANG' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.2)]' : 'text-zinc-500 hover:text-white hover:bg-zinc-800'}`}>
              <Truck weight="fill" size={16}/> Surat Jalan
           </button>
        </div>
      </div>

      {/* 📦 LIST BARANG KERANJANG */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 pb-40 space-y-4 bg-zinc-900/10 scrollbar-hide">
        <div className="max-w-2xl mx-auto space-y-4">
            {logic.cart.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-40 opacity-20 italic">
                  <p className="text-[10px] font-black tracking-widest uppercase text-amber-500">Menunggu Item...</p>
               </div>
            ) : logic.cart.map(item => {
              const qBesar = Number(item.qtyTransferBesar) || 0;
              const qKecil = qBesar * item.multiplier;
              const sisaGudang = (Number(item.stokGudang)||0) - qKecil;

              // 📊 LOGIKA HARGA DINAMIS (Default dari Database, bisa diubah kasir/owner)
              const hargaJualDatabase = Number(item.hargaJual) || 0;
              const currentHargaJual = item.hargaJualEceranInput !== undefined ? Number(item.hargaJualEceranInput) : hargaJualDatabase;

              // 📈 KALKULASI LABA CERDAS (Real-time mengikuti input harga)
              const modalTotal = (Number(item.lastHpp) || 0) * qBesar; 
              const potensiOmset = currentHargaJual * qKecil;
              const potensiLaba = potensiOmset - modalTotal;

              return (
                <div key={item.id} className={`bg-zinc-950 border p-5 rounded-[2rem] flex flex-col gap-4 shadow-xl transition-colors duration-300 ${logic.transferMode === 'ETALASE' ? 'border-amber-900/40 hover:border-amber-500/50' : 'border-blue-900/40 hover:border-blue-500/50'}`}>
                  
                  <div className="flex justify-between items-start">
                    <div className="flex-1 truncate pr-4">
                      <p className="text-[7px] font-black text-zinc-500 tracking-widest mb-1 uppercase bg-zinc-900 inline-block px-2 py-0.5 rounded-md border border-zinc-800">{item.sku}</p>
                      <p className="text-sm font-black text-white uppercase truncate mt-1">{item.nama}</p>
                    </div>
                    <button onClick={() => logic.setCart(logic.cart.filter(x=>x.id!==item.id))} className="text-zinc-600 hover:text-red-500 bg-zinc-900/80 p-2 rounded-full active:scale-90 border border-zinc-800"><X weight="bold"/></button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                     {/* INPUT QTY BESAR (DUS/BOX) */}
                     <div className={`bg-zinc-900/80 p-3 rounded-2xl border shadow-inner transition-colors ${logic.transferMode === 'ETALASE' ? 'border-zinc-800 focus-within:border-amber-500' : 'border-zinc-800 focus-within:border-blue-500'}`}>
                        <label className="text-[7px] text-zinc-500 uppercase block mb-2 font-black tracking-widest">Keluarkan ({item.satuanBesar})</label>
                        <div className="flex items-center">
                           <input type="text" inputMode="numeric" placeholder="0" value={item.qtyTransferBesar} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, qtyTransferBesar: parseNumber(e.target.value)}:x))} className={`w-full bg-transparent text-xl font-black outline-none ${logic.transferMode === 'ETALASE' ? 'text-amber-500' : 'text-blue-500'}`} />
                           <span className="text-[9px] font-black text-zinc-600">{item.satuanBesar}</span>
                        </div>
                     </div>

                     {/* INFO KONVERSI PECAHAN KECIL */}
                     <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800/80 flex flex-col justify-center shadow-inner">
                        <span className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">Otomatis Terpecah:</span>
                        <span className="text-lg font-black text-white">{qKecil.toLocaleString('id-ID')} <span className="text-[9px] text-zinc-400">{item.satuanKecil}</span></span>
                     </div>
                  </div>

                  {/* 🚀 SETTING HARGA & DASHBOARD LABA (KHUSUS MODE ETALASE) */}
                  {logic.transferMode === 'ETALASE' && (
                     <div className="border-t border-zinc-800/60 pt-4 mt-1 animate-in fade-in duration-500">
                        
                        {/* INPUT UBAH HARGA JUAL ECERAN */}
                        <div className="bg-zinc-900/80 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500 shadow-inner flex items-center justify-between mb-3 transition-colors">
                           <div>
                              <label className="text-[7px] text-amber-500 uppercase block mb-1 font-black tracking-widest flex items-center gap-1"><Tag weight="fill"/> Set Harga Jual / {item.satuanKecil}</label>
                              <div className="flex items-center gap-1">
                                 <span className="text-amber-500 font-black">Rp</span>
                                 <input 
                                    type="text" 
                                    inputMode="numeric" 
                                    placeholder={hargaJualDatabase.toLocaleString('id-ID')} 
                                    value={currentHargaJual ? Number(currentHargaJual).toLocaleString('id-ID') : ''} 
                                    onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, hargaJualEceranInput: parseNumber(e.target.value)}:x))} 
                                    className="bg-transparent text-xl text-white font-black outline-none w-32" 
                                 />
                              </div>
                           </div>
                           <div className="text-right">
                              <span className="text-[6px] text-zinc-500 uppercase font-black block mb-0.5">HPP Modal (Pcs)</span>
                              <span className="text-[10px] text-zinc-400 font-bold">Rp {Math.round((item.lastHpp||0) / item.multiplier).toLocaleString('id-ID')}</span>
                           </div>
                        </div>

                        {/* KALKULATOR POTENSI LABA (MUNCUL JIKA QTY > 0) */}
                        {qBesar > 0 && (
                           <div className="bg-green-950/20 p-3 rounded-2xl border border-green-900/40 shadow-inner flex flex-col gap-2">
                              <div className="flex justify-between items-center border-b border-green-900/30 pb-2">
                                 <span className="text-[7px] text-green-500 uppercase font-black tracking-widest flex items-center gap-1"><TrendUp weight="bold"/> Potensi Laba Kotor</span>
                                 <span className="text-[11px] text-green-400 font-black">Rp {potensiLaba.toLocaleString('id-ID')}</span>
                              </div>
                              <div className="flex justify-between items-center px-1">
                                 <div className="flex flex-col">
                                    <span className="text-[6px] text-zinc-500 uppercase font-black tracking-widest">Modal Gudang</span>
                                    <span className="text-[9px] text-zinc-400 font-bold">Rp {modalTotal.toLocaleString('id-ID')}</span>
                                 </div>
                                 <div className="flex flex-col text-right">
                                    <span className="text-[6px] text-zinc-500 uppercase font-black tracking-widest">Estimasi Omset</span>
                                    <span className="text-[9px] text-zinc-300 font-bold">Rp {potensiOmset.toLocaleString('id-ID')}</span>
                                 </div>
                              </div>
                           </div>
                        )}
                     </div>
                  )}

                  {sisaGudang < 0 && <div className="bg-red-950/50 border border-red-900/50 py-1.5 rounded-lg text-center mt-1"><p className="text-[8px] text-red-500 font-black animate-pulse uppercase tracking-widest">⚠️ Peringatan: Stok Vault Tidak Cukup!</p></div>}
                </div>
              );
            })}
        </div>
      </div>

      {/* 🚀 MINIMALIST BOTTOM BAR */}
      <div className="absolute bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-900 p-4 z-20 shadow-[0_-15px_40px_rgba(0,0,0,0.8)] pb-safe">
         <div className="max-w-2xl mx-auto flex justify-between items-center gap-4">
            <div className="flex-1">
               <span className="text-[7px] font-black text-zinc-500 uppercase tracking-[0.2em] block mb-1">Item Dalam Proses</span>
               <span className="text-lg font-black text-white">{logic.cart.length} <span className="text-xs text-zinc-400">SKU</span></span>
            </div>
            <button onClick={() => setIsCheckoutOpen(true)} disabled={logic.cart.length === 0} className={`${logic.transferMode==='ETALASE' ? 'bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)] text-black' : 'bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)] text-white'} px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:grayscale shrink-0`}>
               OTORISASI
            </button>
         </div>
      </div>

      {/* 📝 MODAL LACI FORM PENGIRIMAN (BOTTOM SHEET) */}
      {isCheckoutOpen && (
         <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center animate-in fade-in duration-300 sm:p-4">
            <div className="w-full max-w-md bg-zinc-950 border-t-2 sm:border-2 border-zinc-800 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom-full duration-300 pb-safe relative">
               
               <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>

               <div className="flex justify-between items-center mb-6">
                  <h3 className={`text-sm font-black uppercase tracking-widest flex items-center gap-2 ${logic.transferMode==='ETALASE'?'text-amber-500':'text-blue-500'}`}>
                     <CheckCircle weight="fill" size={20}/> Validasi {logic.transferMode==='ETALASE' ? 'Pecah Barang' : 'Surat Jalan'}
                  </h3>
                  <button onClick={() => setIsCheckoutOpen(false)} className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-500 font-black active:scale-90 border border-zinc-800 hover:text-white transition-colors"><X weight="bold"/></button>
               </div>

               <div className="space-y-4">
                  {logic.transferMode === 'CABANG' && (
                     <>
                        <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800 focus-within:border-blue-500 transition-colors">
                           <label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1.5 ml-1">Tujuan Cabang</label>
                           <input type="text" value={logic.tujuanCabang} onChange={e=>logic.setTujuanCabang(e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-xs px-1 uppercase" placeholder="MISAL: CABANG SUDIRMAN" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                           <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800 focus-within:border-blue-500 transition-colors">
                              <label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1.5 ml-1">Nama Supir</label>
                              <input type="text" value={logic.namaKurir} onChange={e=>logic.setNamaKurir(e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-xs px-1 uppercase" placeholder="NAMA SUPIR" />
                           </div>
                           <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800 focus-within:border-blue-500 transition-colors">
                              <label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1.5 ml-1">Plat Nomor</label>
                              <input type="text" value={logic.platNomor} onChange={e=>logic.setPlatNomor(e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-xs px-1 uppercase" placeholder="B 1234 CD" />
                           </div>
                        </div>
                     </>
                  )}

                  {logic.transferMode === 'ETALASE' && (
                     <div className="bg-amber-950/20 p-6 rounded-3xl border border-amber-900/30 text-center shadow-inner">
                        <Storefront weight="fill" className="text-amber-500 text-4xl mx-auto mb-3 opacity-80"/>
                        <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest leading-relaxed">Stok Master akan dipecah dan dipindahkan ke Rak Etalase Toko beserta Harga Terbarunya.</p>
                     </div>
                  )}

                  {/* TOMBOL EKSEKUSI */}
                  <div className="flex gap-3 pt-5 border-t border-zinc-800/50 mt-2">
                      <button onClick={() => { logic.handleAuthorize('save'); setIsCheckoutOpen(false); }} disabled={logic.isProcessing} className="flex-1 py-4 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all hover:bg-zinc-800 active:scale-95 disabled:opacity-30">
                         Simpan
                      </button>
                      <button onClick={() => { logic.handleAuthorize('print'); setIsCheckoutOpen(false); }} disabled={logic.isProcessing} className={`flex-1 py-4 ${logic.transferMode==='ETALASE' ? 'bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)] text-black' : 'bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)] text-white'} rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all active:scale-95 disabled:opacity-30`}>
                         Cetak PDF
                      </button>
                   </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default TransferCart;
