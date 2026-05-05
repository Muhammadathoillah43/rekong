import React, { useState } from 'react';
import { Calculator, X, Plus, Receipt, Buildings } from 'phosphor-react';

const ProcurementCart = ({ logic, totals }) => {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const isPO = logic.transactionMode === 'PO';
  const parseNumber = (val) => String(val).replace(/\D/g, '');

  return (
    <div className="flex-1 w-full h-full flex flex-col bg-zinc-950 relative overflow-hidden">
      
      {/* 📌 HEADER VENDOR */}
      <div className="shrink-0 bg-zinc-950 border-b border-zinc-900 p-4 z-10 sticky top-0 shadow-lg">
        <div className="grid grid-cols-2 gap-3 max-w-4xl mx-auto">
          <div className="bg-zinc-900/50 p-2 rounded-xl border border-zinc-800 focus-within:border-amber-500/50 transition-colors">
             <label className="text-[6px] text-zinc-500 uppercase font-black tracking-widest block mb-1 ml-1">Nama Supplier / Vendor</label>
             <input type="text" value={logic.supplierName} onChange={e => logic.setSupplierName(e.target.value)} disabled={logic.isProcessing} className="w-full bg-transparent text-white focus:text-amber-500 outline-none text-[11px] uppercase font-black px-1" placeholder="KETIK VENDOR..." />
          </div>
          <div className="bg-zinc-900/50 p-2 rounded-xl border border-zinc-800 focus-within:border-amber-500/50 transition-colors">
             <label className="text-[6px] text-zinc-500 uppercase font-black tracking-widest block mb-1 ml-1">No Faktur Tagihan</label>
             <input type="text" value={logic.invoiceNumber} onChange={e => logic.setInvoiceNumber(e.target.value)} disabled={logic.isProcessing} className="w-full bg-transparent text-amber-500 outline-none text-[11px] uppercase font-black px-1" placeholder="INV-XXXXX" />
          </div>
        </div>
      </div>

      {/* 📦 LIST INPUT BARANG (Scrollable Area) */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 pb-40 space-y-3 bg-zinc-900/10 scrollbar-hide">
        <div className="max-w-4xl mx-auto space-y-3">
            {logic.cart.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-40 opacity-20 italic">
                  <p className="text-[10px] font-black tracking-widest uppercase">Keranjang Kosong</p>
               </div>
            ) : logic.cart.map(item => {
              const q = Number(item.qtyInput) || 0;
              const dItem = Number(item.diskonPersen) || 0;
              const hKotor = Number(item.hargaBeliKotorInput) || 0;
              const jualGrosir = Number(item.hargaJualGrosirInput) || 0;
              
              // REVERSE COSTING MATH WITH DISCOUNT
              const hppBersih = hKotor - (hKotor * (dItem / 100));
              const tagihanBersih = hppBersih * q;
              const labaKotorSatuan = jualGrosir - hppBersih;
              const totalLabaKotor = labaKotorSatuan * q;

              // PO MATH
              const estHpp = Number(item.totalTagihanInput) || 0;
              const rowGrossPO = q * estHpp;
              const netPO = rowGrossPO - (rowGrossPO * (dItem / 100));

              return (
                <div key={item.id} className="bg-zinc-950 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-4 shadow-lg focus-within:border-amber-500/30 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 truncate pr-4">
                      <p className="text-[6px] font-black text-zinc-500 tracking-widest mb-0.5 uppercase">{item.sku}</p>
                      <p className="text-xs font-bold text-white uppercase truncate">{item.nama}</p>
                    </div>
                    <button onClick={() => logic.setCart(logic.cart.filter(x=>x.id!==item.id))} className="text-zinc-600 hover:text-red-500 bg-zinc-900 w-8 h-8 flex items-center justify-center rounded-full border border-zinc-800 active:scale-90"><X weight="bold"/></button>
                  </div>

                  {/* 🚀 FORM INPUT DINAMIS */}
                  {isPO ? (
                     <div className="grid grid-cols-3 gap-2">
                        <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-800">
                           <label className="text-[5px] text-zinc-500 uppercase block mb-1 font-black tracking-widest">Qty Dipesan</label>
                           <input type="text" inputMode="numeric" placeholder="0" value={item.qtyInput ? Number(item.qtyInput).toLocaleString('id-ID') : ''} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, qtyInput: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-sm text-white outline-none font-black" />
                        </div>
                        <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-800">
                           <label className="text-[5px] text-zinc-500 uppercase block mb-1 font-black tracking-widest">Est. HPP (Rp)</label>
                           <input type="text" inputMode="numeric" placeholder="0" value={item.totalTagihanInput ? Number(item.totalTagihanInput).toLocaleString('id-ID') : ''} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, totalTagihanInput: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-sm text-blue-400 font-black outline-none" />
                        </div>
                        <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/30">
                           <label className="text-[5px] text-amber-500/80 uppercase block mb-1 font-black tracking-widest">Disc Item (%)</label>
                           <input type="text" inputMode="numeric" placeholder="0" value={item.diskonPersen} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, diskonPersen: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-sm text-amber-500 font-black outline-none" />
                        </div>
                        <div className="col-span-3 flex justify-between bg-blue-900/20 p-2.5 rounded-lg border border-blue-900/30 mt-1">
                           <span className="text-[7px] text-blue-400 uppercase font-black tracking-widest">Subtotal Est.</span>
                           <span className="text-[11px] font-black text-blue-400">Rp {netPO.toLocaleString('id-ID')}</span>
                        </div>
                     </div>
                  ) : (
                     <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                           <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 focus-within:border-amber-500 shadow-inner">
                              <label className="text-[5px] text-zinc-500 uppercase block mb-1 font-black tracking-widest">Qty Terima ({item.satuanBesar})</label>
                              <input type="text" inputMode="numeric" placeholder="0" value={item.qtyInput ? Number(item.qtyInput).toLocaleString('id-ID') : ''} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, qtyInput: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-sm text-white outline-none font-black" />
                           </div>
                           <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 focus-within:border-amber-500 shadow-inner">
                              <label className="text-[5px] text-zinc-500 uppercase block mb-1 font-black tracking-widest">Harga Pricelist</label>
                              <input type="text" inputMode="numeric" placeholder="0" value={item.hargaBeliKotorInput ? Number(item.hargaBeliKotorInput).toLocaleString('id-ID') : ''} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, hargaBeliKotorInput: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-sm text-blue-400 font-black outline-none" />
                           </div>
                           <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/30 focus-within:border-amber-500 shadow-inner">
                              <label className="text-[5px] text-amber-500/80 uppercase block mb-1 font-black tracking-widest">Disc Item (%)</label>
                              <input type="text" inputMode="numeric" placeholder="0" value={item.diskonPersen} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, diskonPersen: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-sm text-amber-500 font-black outline-none" />
                           </div>
                        </div>

                        {/* REVERSE COSTING DISPLAY */}
                        {q > 0 && hKotor > 0 && (
                           <div className="flex justify-between items-center bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80 mt-1">
                              <div className="flex items-center gap-2"><Calculator weight="fill" className="text-amber-500"/><span className="text-[7px] font-black text-zinc-400 uppercase tracking-widest">HPP Modal (Net)</span></div>
                              <span className="text-xs font-black text-zinc-300">Rp {hppBersih.toLocaleString('id-ID')} <span className="text-[7px] text-zinc-600">/{item.satuanBesar}</span></span>
                           </div>
                        )}

                        <div className="border-t border-zinc-800/60 pt-3">
                           <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 focus-within:border-green-500 shadow-inner">
                              <label className="text-[6px] text-zinc-500 uppercase block mb-1 font-black tracking-widest">Set Harga Jual Grosir (Rp)</label>
                              <input type="text" inputMode="numeric" placeholder="0" value={item.hargaJualGrosirInput ? Number(item.hargaJualGrosirInput).toLocaleString('id-ID') : ''} onChange={e => logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, hargaJualGrosirInput: parseNumber(e.target.value)}:x))} className="w-full bg-transparent text-base text-green-400 font-black outline-none" />
                           </div>
                        </div>

                        {/* ANALYTIC LABA KOTOR */}
                        {q > 0 && hKotor > 0 && (
                           <div className="bg-green-950/20 border border-green-900/30 p-3 rounded-xl mt-2 flex flex-col gap-1">
                              <p className="text-[7px] font-black text-green-500/80 uppercase tracking-[0.2em] text-center mb-1 border-b border-green-900/30 pb-1">Estimasi Laba Kotor Gudang</p>
                              <div className="flex justify-between items-end">
                                 <span className="text-[8px] text-zinc-400 font-bold uppercase">Rp {labaKotorSatuan.toLocaleString('id-ID')} / {item.satuanBesar}</span>
                                 <span className="text-lg font-black text-green-500 italic tracking-tighter">Rp {totalLabaKotor.toLocaleString('id-ID')}</span>
                              </div>
                           </div>
                        )}
                        {labaKotorSatuan < 0 && <p className="text-[7px] text-red-500 font-black text-center animate-pulse uppercase tracking-widest mt-1">⚠️ Rugi! Jual di bawah HPP!</p>}
                     </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>

      {/* 🚀 MINIMALIST BOTTOM BAR CHECKOUT */}
      <div className="absolute bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-900 p-4 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] pb-safe">
         <div className="max-w-4xl mx-auto flex justify-between items-center gap-4">
            <div className="flex-1 overflow-hidden">
               <span className="text-[7px] font-black text-zinc-500 uppercase tracking-[0.2em] block mb-0.5 truncate">{isPO ? 'Est. Tagihan PO' : 'Total Tagihan Inbound'}</span>
               <span className={`text-xl font-black italic tracking-tighter leading-none truncate block ${isPO ? 'text-blue-500' : 'text-amber-500'}`}>Rp {totals.totalGross.toLocaleString('id-ID')}</span>
            </div>
            <button onClick={() => setIsCheckoutOpen(true)} disabled={logic.cart.length === 0} className={`${isPO ? 'bg-blue-600 shadow-blue-600/30' : 'bg-amber-500 shadow-amber-500/30'} text-black px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-50 shrink-0`}>
               OTORISASI
            </button>
         </div>
      </div>

      {/* 💰 MODAL LACI PEMBAYARAN (BOTTOM SHEET) */}
      {isCheckoutOpen && (
         <div className="absolute inset-0 z-50 bg-black/80 flex items-end justify-center animate-in fade-in duration-300 sm:p-4">
            <div className="w-full max-w-lg bg-zinc-950 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom-full duration-300 pb-safe relative">
               
               <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-5 sm:hidden"></div>

               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                     <Receipt weight="fill" className={isPO ? 'text-blue-500' : 'text-amber-500'} size={20}/> 
                     Validasi {isPO ? 'Purchase Order' : 'Penerimaan'}
                  </h3>
                  <button onClick={() => setIsCheckoutOpen(false)} className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-500 font-black active:scale-90"><X weight="bold"/></button>
               </div>

               <div className="space-y-4">
                  {/* PPN & Diskon Global */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800 flex justify-between items-center focus-within:border-amber-500">
                       <div className="flex flex-col w-12">
                          <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest mb-0.5">Disc All %</span>
                          <input type="text" inputMode="numeric" placeholder="0" value={logic.globalDiscount} onChange={e=>logic.setGlobalDiscount(parseNumber(e.target.value))} className="w-full bg-transparent border-b border-zinc-700 text-white font-black outline-none text-xs pb-1" />
                       </div>
                       <span className="text-[9px] text-zinc-400 font-black">- {totals.discGlobalNominal.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800 flex justify-between items-center focus-within:border-amber-500">
                       <div className="flex flex-col w-12">
                          <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest mb-0.5">PPN Pajak %</span>
                          <input type="text" inputMode="numeric" placeholder="0" value={logic.ppnPercent} onChange={e=>logic.setPpnPercent(parseNumber(e.target.value))} className="w-full bg-transparent border-b border-zinc-700 text-white font-black outline-none text-xs pb-1" />
                       </div>
                       <span className="text-[9px] text-zinc-400 font-black">+ {totals.ppnNominal.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-end py-3 border-b border-zinc-900">
                     <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Grand Total Akhir</span>
                     <span className={`text-3xl font-black tracking-tighter ${isPO ? 'text-blue-500' : 'text-amber-500'}`}>Rp {totals.grandTotal.toLocaleString('id-ID')}</span>
                  </div>

                  {/* Metode Bayar Khusus Inbound */}
                  {!isPO && (
                     <>
                        <div className="grid grid-cols-3 gap-2">
                          {['CASH', 'TRANSFER', 'DEBT'].map(m => (
                            <button key={m} onClick={()=>logic.setPaymentMethod(m)} className={`py-3 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all active:scale-95 ${logic.paymentMethod===m ? (m==='DEBT' ? 'bg-red-600 text-white shadow-lg' : 'bg-amber-500 text-black shadow-lg') : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>{m === 'DEBT' ? 'NGUTANG' : m}</button>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                           <div className="flex-1 flex justify-between items-center bg-zinc-900 p-3 rounded-xl border border-zinc-800 focus-within:border-amber-500">
                             <span className="text-[8px] text-zinc-500 font-black uppercase ml-1">Bayar (Rp)</span>
                             <input type="text" inputMode="numeric" placeholder="0" value={logic.amountPaid ? Number(logic.amountPaid).toLocaleString('id-ID') : ''} onChange={e=>logic.setAmountPaid(parseNumber(e.target.value))} className="bg-transparent text-right text-white font-black text-lg outline-none w-full ml-2" />
                           </div>
                           {logic.paymentMethod === 'DEBT' && (
                              <div className="flex-1 bg-red-950/20 p-3 rounded-xl border border-red-900/50 flex flex-col justify-center animate-in slide-in-from-right-2">
                                 <span className="text-[6px] text-red-400 font-black uppercase tracking-widest mb-1">Jatuh Tempo</span>
                                 <input type="date" value={logic.dueDate} onChange={e=>logic.setDueDate(e.target.value)} className="bg-transparent text-red-500 font-black text-xs outline-none w-full" />
                              </div>
                           )}
                        </div>
                     </>
                  )}

                  {/* TOMBOL EKSEKUSI */}
                  <div className="flex gap-3 pt-5">
                      <button onClick={() => { logic.handleAuthorize('save'); setIsCheckoutOpen(false); }} disabled={logic.isProcessing || !logic.supplierName} className="flex-1 py-4 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all active:scale-95 disabled:opacity-30">
                         Simpan Riwayat
                      </button>
                      <button onClick={() => { logic.handleAuthorize('print'); setIsCheckoutOpen(false); }} disabled={logic.isProcessing || !logic.supplierName} className={`flex-1 py-4 ${isPO ? 'bg-blue-600 shadow-blue-600/20' : 'bg-amber-500 shadow-amber-500/20 text-black'} rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] shadow-xl active:scale-95 disabled:opacity-30`}>
                         Cetak Dokumen
                      </button>
                   </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};
export default ProcurementCart;
