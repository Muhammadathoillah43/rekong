import React from 'react';
import { Tag, Warning, CaretDown, PauseCircle, Trash } from 'phosphor-react';

const KasirCart = ({ logic, totals }) => {
  const parseNumber = (val) => String(val).replace(/\D/g, '');

  return (
    <div className={`w-full md:w-[40%] flex-col bg-zinc-900/40 min-h-0 relative ${logic.activeTab === 'CART' ? 'flex' : 'hidden md:flex'}`}>
      
      {/* 🚀 HEADER KERANJANG (HOLD/CLEAR) */}
      <div className="shrink-0 p-4 border-b border-zinc-800/80 flex justify-between items-center bg-zinc-950/80 backdrop-blur-md">
         <div className="flex items-center gap-2">
            <button onClick={() => logic.setActiveTab('CATALOG')} className="md:hidden w-8 h-8 flex items-center justify-center bg-zinc-900 rounded-xl text-amber-500 active:scale-90 border border-zinc-800">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <h2 className="text-[12px] font-black text-white uppercase tracking-widest flex items-center gap-2">
               🛒 Terminal Cart {logic.sourceGudang && <span className="bg-red-600 px-2 py-0.5 rounded text-[8px] text-white animate-pulse">VAULT MODE</span>}
            </h2>
         </div>
         <div className="flex gap-2">
            <button onClick={() => logic.holdTransaction()} className="text-[8px] text-blue-400 font-black uppercase tracking-widest border border-blue-900/50 hover:bg-blue-900/30 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-lg shadow-blue-500/10">
               <PauseCircle weight="fill" size={14}/> TAHAN <span className="hidden sm:inline opacity-50">[F4]</span>
            </button>
            <button onClick={()=>logic.setCart([])} className="text-[8px] text-red-500 font-black uppercase tracking-widest border border-red-900/50 hover:bg-red-900/30 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
               <Trash weight="fill" size={14}/> KOSONG
            </button>
         </div>
      </div>

      {/* 📦 LIST ANTREAN TERTUNDA (HOLD CARTS) */}
      {logic.heldCarts.length > 0 && (
         <div className="shrink-0 bg-blue-950/20 p-3 border-b border-blue-900/30 flex gap-2 overflow-x-auto scrollbar-hide shadow-inner">
            <div className="text-[8px] font-black text-blue-500 uppercase tracking-widest flex items-center shrink-0 pr-2 border-r border-blue-900/50 mr-1">Antrean Ditahan:</div>
            {logic.heldCarts.map((h) => (
               <button key={h.id} onClick={() => logic.recallTransaction(h.id)} className="shrink-0 bg-blue-900/50 hover:bg-blue-600 border border-blue-500/50 text-white text-[9px] font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 shadow-lg">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  {h.time} ({h.cartData.length} Item)
               </button>
            ))}
         </div>
      )}

      {/* 🛍️ ITEMS LIST (MENAMPILKAN PROMO) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide pt-4">
         {totals.calculatedCart.length === 0 ? (
            <div className="h-full flex items-center justify-center opacity-30"><p className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500">Menunggu Barcode...</p></div>
         ) : totals.calculatedCart.map(item => (
            <div key={item.customId} className={`bg-gradient-to-br from-zinc-900/80 to-zinc-950 border p-3 rounded-2xl flex flex-col gap-2 shadow-xl backdrop-blur-md transition-all ${logic.sourceGudang ? 'border-red-900/50 shadow-red-900/10' : 'border-zinc-800 shadow-black'}`}>
               <div className="flex justify-between items-start">
                  <div className="flex-1 pr-2">
                     <h4 className="text-[10px] font-bold text-white uppercase leading-tight line-clamp-2">{item.nama}</h4>
                     
                     {/* 🎁 BADGE PROMO APPLIED */}
                     {item.appliedPromo && (
                        <div className="mt-1.5 inline-flex items-center gap-1 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded text-[7px] font-black text-rose-400 uppercase tracking-widest">
                           <Tag weight="fill" size={10}/> {item.appliedPromo}
                        </div>
                     )}
                  </div>
                  <div className="text-right">
                     <span className={`text-[12px] font-black tracking-tighter block ${item.finalDiscNominal > 0 ? 'text-green-400' : 'text-white'}`}>Rp {item.net.toLocaleString('id-ID')}</span>
                     {item.finalDiscNominal > 0 && <span className="text-[8px] font-bold text-rose-500 line-through">Rp {item.gross.toLocaleString('id-ID')}</span>}
                  </div>
               </div>
               
               <div className="flex justify-between items-end mt-1 border-t border-zinc-800/50 pt-2">
                  <div className="flex items-center gap-2">
                     <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest border ${logic.sourceGudang ? 'text-red-400 bg-red-950/30 border-red-900/30' : 'text-amber-500 bg-amber-950/30 border-amber-900/30'}`}>{item.varianUom}</span>
                     <p className="text-[8px] text-zinc-500 font-bold tracking-widest">Rp {item.hargaVarian.toLocaleString('id-ID')}</p>
                  </div>
                  
                  {/* QTY CONTROLLER */}
                  <div className="flex items-center gap-3 bg-zinc-900 rounded-xl p-1 border border-zinc-700 shadow-inner">
                     <button onClick={()=>logic.updateQty(item.customId, item.qty - 1)} className="w-6 h-6 flex items-center justify-center text-zinc-400 font-bold hover:bg-zinc-700 hover:text-white rounded-lg transition-colors">-</button>
                     <span className="text-[11px] font-black w-4 text-center text-white">{item.qty}</span>
                     <button onClick={()=>logic.updateQty(item.customId, item.qty + 1)} className="w-6 h-6 flex items-center justify-center text-zinc-400 font-bold hover:bg-zinc-700 hover:text-white rounded-lg transition-colors">+</button>
                  </div>
               </div>
            </div>
         ))}
      </div>

      {/* 💳 CHECKOUT AREA & BUKU PELANGGAN */}
      <div className="shrink-0 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800 p-5 rounded-t-[2rem] shadow-[0_-15px_50px_rgba(0,0,0,0.8)] z-20">
         
         <div className="mb-4 bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800/80 relative shadow-inner">
            <div className="flex justify-between items-center mb-1.5 px-1">
               <label className="text-[7px] font-black text-zinc-500 uppercase tracking-widest">Pilih Pelanggan / Member CRM</label>
               {logic.selectedCustomer.totalHutang > 0 && <span className="text-[7px] font-black text-red-500 animate-pulse uppercase tracking-widest flex items-center gap-1"><Warning weight="fill"/> Hutang: Rp {logic.selectedCustomer.totalHutang.toLocaleString('id-ID')}</span>}
            </div>

            <div onClick={() => logic.setIsCustomerDropdownOpen(!logic.isCustomerDropdownOpen)} className="w-full bg-zinc-950 border border-zinc-700 p-3 rounded-xl text-white text-[10px] font-black uppercase cursor-pointer flex justify-between items-center hover:border-amber-500 transition-colors">
               <span className={logic.selectedCustomer.id === 'UMUM' ? 'text-zinc-400' : 'text-amber-500'}>{logic.selectedCustomer.nama}</span>
               <CaretDown weight="bold" className={logic.isCustomerDropdownOpen ? "rotate-180 transition-transform text-amber-500" : "transition-transform text-zinc-500"}/>
            </div>

            {logic.isCustomerDropdownOpen && (
               <div className="absolute bottom-full left-0 right-0 mb-2 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden max-h-48 flex flex-col z-[100] animate-in slide-in-from-bottom-2">
                  <div className="p-2 border-b border-zinc-800 shrink-0 bg-zinc-950/50">
                     <input autoFocus type="text" placeholder="CARI MEMBER CRM..." value={logic.searchCustomer} onChange={e => logic.setSearchCustomer(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-[10px] text-white font-bold uppercase outline-none focus:border-amber-500 shadow-inner" />
                  </div>
                  <div className="flex-1 overflow-y-auto">
                     {logic.pelangganList.filter(p => p.nama.includes(logic.searchCustomer.toUpperCase())).map(p => (
                        <div key={p.id} onClick={() => { logic.setSelectedCustomer(p); logic.setIsCustomerDropdownOpen(false); logic.setSearchCustomer(''); }} className="p-3.5 border-b border-zinc-800/50 hover:bg-amber-500 hover:text-black cursor-pointer text-[9px] font-black uppercase text-zinc-300 flex justify-between items-center transition-colors">
                           <span>{p.nama}</span>
                           {p.totalHutang > 0 && <span className="text-[8px] bg-red-950 text-red-500 px-2 py-0.5 rounded shadow-inner">Rp {p.totalHutang.toLocaleString('id-ID')}</span>}
                        </div>
                     ))}
                  </div>
                  {logic.searchCustomer && logic.pelangganList.filter(p => p.nama.includes(logic.searchCustomer.toUpperCase())).length === 0 && (
                     <div className="p-4 bg-zinc-950 text-[8px] font-black uppercase text-zinc-500 text-center shrink-0">
                        ❌ MEMBER TIDAK DITEMUKAN<br/><span className="text-[6px] text-zinc-600 block mt-1">Harap hubungi Manajer untuk mendaftar</span>
                     </div>
                  )}
               </div>
            )}
         </div>
         
         <div className="flex justify-between items-end mb-4 px-1">
            <div>
               <span className="text-[8px] text-zinc-500 font-black block uppercase tracking-widest mb-1">Total {logic.totalItemQty} Qty</span>
               {totals.totalDiscount > 0 && <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest bg-rose-500/10 px-2 py-0.5 rounded-lg border border-rose-500/20">Hemat: Rp {totals.totalDiscount.toLocaleString('id-ID')}</span>}
            </div>
            <span className="text-3xl font-black text-amber-500 tracking-tighter leading-none italic">Rp {totals.grandTotal.toLocaleString('id-ID')}</span>
         </div>

         <div className="grid grid-cols-3 gap-2 mb-4">
            {['CASH', 'TRANSFER', 'PIUTANG'].map(m => (
               <button key={m} onClick={()=>logic.setPaymentMethod(m)} className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 ${logic.paymentMethod===m ? (m==='PIUTANG' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-amber-500 text-black shadow-lg shadow-amber-500/30') : 'bg-zinc-900 text-zinc-500 border border-zinc-800 hover:border-zinc-600'}`}>{m === 'PIUTANG' ? 'NGEBON' : m}</button>
            ))}
         </div>

         <div className="flex flex-col gap-2 mb-5">
            {logic.paymentMethod !== 'PIUTANG' && (
               <div className="flex items-center bg-zinc-900 p-3 rounded-xl border border-zinc-700 focus-within:border-amber-500 shadow-inner transition-colors">
                  <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest ml-2 flex-1">Uang Diterima</span>
                  <span className="text-amber-500 font-black mr-2 text-lg">Rp</span>
                  <input id="input-uang-bayar" type="text" inputMode="numeric" placeholder="0" value={logic.amountPaid ? Number(logic.amountPaid).toLocaleString('id-ID') : ''} onChange={e=>logic.setAmountPaid(parseNumber(e.target.value))} className="w-36 bg-transparent text-right text-white font-black text-2xl outline-none" />
               </div>
            )}
            {logic.paymentMethod !== 'PIUTANG' && totals.change > 0 && (
               <div className="flex justify-between items-center px-4 py-2.5 bg-green-950/30 rounded-xl border border-green-900/50 shadow-inner animate-in slide-in-from-top-2"><span className="text-[9px] font-black text-green-600 uppercase tracking-widest">Uang Kembalian</span><span className="text-xl font-black text-green-500 italic tracking-tighter">Rp {totals.change.toLocaleString('id-ID')}</span></div>
            )}
         </div>

         <div className="flex gap-3">
            <button onClick={() => logic.handleCheckout('save')} disabled={logic.isProcessing || logic.cart.length === 0} className="flex-1 py-4 bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-amber-500/50 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 disabled:opacity-30 transition-all">SIMPAN DATA</button>
            <button onClick={() => logic.handleCheckout('print')} disabled={logic.isProcessing || logic.cart.length === 0} className="flex-1 py-4 bg-amber-500 text-black hover:bg-amber-400 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-amber-500/20 active:scale-95 disabled:opacity-30 transition-all flex items-center justify-center gap-2">
               CETAK STRUK
            </button>
         </div>
      </div>
    </div>
  );
};
export default KasirCart;
