import React, { useState } from 'react';
import { useKasirLapangan } from '../hooks/useKasirLapangan';
import { ShoppingCart, Truck, Notepad, X, CheckCircle, WarningCircle, User } from 'phosphor-react';

const KasirLapangan = ({ user }) => {
  const logic = useKasirLapangan(user);
  const [search, setSearch] = useState('');
  const totals = logic.calculateTotals();

  const filteredItems = logic.activeProducts.filter(b => 
     (b.nama || '').toUpperCase().includes(search.toUpperCase())
  );

  return (
    <div className="w-full h-full bg-zinc-950 flex flex-col relative overflow-hidden">
      
      {/* 🚀 HEADER & HYBRID TOGGLE */}
      <div className="shrink-0 bg-zinc-950/90 backdrop-blur-xl p-4 border-b border-zinc-900 z-10 sticky top-0 shadow-lg">
         
         <div className="flex items-center justify-between mb-4">
            <div>
               <h1 className="text-xl font-black italic tracking-tighter text-white uppercase leading-none">FIELD<span className={logic.salesMode === 'KANVAS' ? 'text-amber-500' : 'text-blue-500'}>FORCE</span></h1>
               <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-[0.3em]">Armada {user?.nama || 'Sales'}</p>
            </div>
         </div>

         {/* 🔘 SAKELAR HYBRID MODE */}
         <div className="flex bg-zinc-900 border border-zinc-800 rounded-2xl p-1.5 shadow-inner mb-4">
            <button 
               onClick={() => { logic.setSalesMode('KANVAS'); logic.setCart([]); }} 
               className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${logic.salesMode === 'KANVAS' ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'text-zinc-500 hover:text-white'}`}
            >
               <Truck weight="fill" size={16}/> Jual Kanvas
            </button>
            <button 
               onClick={() => { logic.setSalesMode('TO'); logic.setCart([]); }} 
               className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${logic.salesMode === 'TO' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'text-zinc-500 hover:text-white'}`}
            >
               <Notepad weight="fill" size={16}/> Ambil Pesanan (TO)
            </button>
         </div>

         <input 
            type="text" placeholder="CARI BARANG..." value={search} onChange={e => setSearch(e.target.value)} 
            className={`w-full bg-zinc-900 border p-3.5 rounded-xl text-white text-[11px] font-bold uppercase outline-none shadow-inner transition-colors ${logic.salesMode === 'KANVAS' ? 'border-amber-500/30 focus:border-amber-500' : 'border-blue-500/30 focus:border-blue-500'}`} 
         />
      </div>

      {/* 📦 GRID BARANG */}
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 md:grid-cols-4 gap-3 content-start pb-32">
         {filteredItems.length === 0 ? (
            <div className="col-span-full py-20 text-center opacity-30 flex flex-col items-center">
               <WarningCircle size={48} weight="duotone" className={logic.salesMode === 'KANVAS' ? 'text-amber-500' : 'text-blue-500'}/>
               <p className="text-[10px] font-black uppercase tracking-widest mt-2">{logic.salesMode === 'KANVAS' ? 'Tas Mobil Kosong' : 'Gudang Kosong'}</p>
            </div>
         ) : filteredItems.map(item => {
            const stok = logic.salesMode === 'KANVAS' ? (Number(item.qtyTas)||0) : (Number(item.stokGudang)||0);
            return (
               <div key={item.id} onClick={() => logic.addToCart(item)} className={`bg-zinc-900/60 border p-4 rounded-3xl flex flex-col gap-2 cursor-pointer active:scale-95 transition-all shadow-lg ${stok <= 0 ? 'opacity-40 grayscale' : (logic.salesMode === 'KANVAS' ? 'border-zinc-800 hover:border-amber-500' : 'border-zinc-800 hover:border-blue-500')}`}>
                  <div className="flex justify-between items-start">
                     <span className="text-[6px] font-black text-zinc-500 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">{item.sku}</span>
                     <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${stok <= 0 ? 'bg-red-950 text-red-500' : 'bg-zinc-800 text-zinc-300'}`}>Stok: {stok}</span>
                  </div>
                  <h3 className="text-[11px] font-black text-white uppercase leading-tight line-clamp-2 mt-1">{item.nama}</h3>
                  <p className={`text-[12px] font-black tracking-tighter mt-auto ${logic.salesMode === 'KANVAS' ? 'text-amber-500' : 'text-blue-400'}`}>Rp {(Number(item.hargaJual)||0).toLocaleString('id-ID')}</p>
               </div>
            )
         })}
      </div>

      {/* 🚀 FLOATING CHECKOUT BUTTON */}
      {logic.cart.length > 0 && (
         <div className="absolute bottom-6 left-4 right-4 z-40 animate-in slide-in-from-bottom-4">
            <button onClick={() => logic.setIsCartOpen(true)} className={`w-full p-4 rounded-full flex items-center justify-between shadow-2xl border-2 active:scale-95 transition-transform ${logic.salesMode === 'KANVAS' ? 'bg-gradient-to-r from-amber-500 to-amber-600 border-white/20' : 'bg-gradient-to-r from-blue-600 to-blue-700 border-white/20'}`}>
               <div className="flex items-center gap-3">
                  <div className="bg-black/20 w-8 h-8 rounded-full flex items-center justify-center font-black text-white text-xs">{totals.totalQty}</div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-white">{logic.salesMode === 'KANVAS' ? 'Bayar Kanvas' : 'Review Draft TO'}</span>
               </div>
               <span className="text-lg font-black text-white italic tracking-tighter pr-2">Rp {totals.grandTotal.toLocaleString('id-ID')}</span>
            </button>
         </div>
      )}

      {/* 🧾 LACI KERANJANG (BOTTOM SHEET) */}
      {logic.isCartOpen && (
         <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col justify-end animate-in fade-in duration-300">
            <div className={`w-full h-[90vh] bg-zinc-950 border-t-4 rounded-t-[2.5rem] flex flex-col shadow-[0_-20px_50px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom-full duration-300 pb-safe ${logic.salesMode === 'KANVAS' ? 'border-amber-500' : 'border-blue-600'}`}>
               
               <div className="shrink-0 p-5 flex justify-between items-center border-b border-zinc-900">
                  <div>
                     <h2 className="text-white font-black uppercase tracking-widest flex items-center gap-2">
                        {logic.salesMode === 'KANVAS' ? <ShoppingCart className="text-amber-500"/> : <Notepad className="text-blue-500"/>} 
                        {logic.salesMode === 'KANVAS' ? 'Checkout Kanvas' : 'Draft Pesanan TO'}
                     </h2>
                  </div>
                  <button onClick={() => logic.setIsCartOpen(false)} className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 active:scale-90"><X weight="bold"/></button>
               </div>

               <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-zinc-900/10">
                  {logic.cart.map(item => (
                     <div key={item.id} className="bg-zinc-900/50 p-4 rounded-2xl flex justify-between items-center border border-zinc-800">
                        <div className="flex-1 pr-4">
                           <h4 className="text-[11px] font-bold text-white uppercase">{item.nama}</h4>
                           <span className={`text-[12px] font-black tracking-tighter ${logic.salesMode === 'KANVAS' ? 'text-amber-500' : 'text-blue-400'}`}>Rp {item.hargaVarian.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex items-center gap-4 bg-zinc-950 rounded-xl p-1.5 border border-zinc-800">
                           <button onClick={()=>logic.updateQty(item.id, item.qty - 1)} className="w-6 h-6 flex items-center justify-center text-zinc-400 font-bold hover:text-white">-</button>
                           <span className="text-[12px] font-black w-4 text-center text-white">{item.qty}</span>
                           <button onClick={()=>logic.updateQty(item.id, item.qty + 1)} className="w-6 h-6 flex items-center justify-center text-zinc-400 font-bold hover:text-white">+</button>
                        </div>
                     </div>
                  ))}
               </div>

               <div className="shrink-0 bg-zinc-950 p-6 border-t border-zinc-900">
                  <div className="mb-4">
                     <label className="text-[7px] text-zinc-500 font-black uppercase tracking-widest block mb-2 flex items-center gap-1"><User weight="fill"/> Pelanggan / Toko Tujuan</label>
                     <select value={logic.selectedCustomer.id} onChange={e => {
                        const cust = logic.customers.find(c => c.id === e.target.value);
                        if(cust) logic.setSelectedCustomer(cust);
                     }} className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-white text-[10px] font-black uppercase outline-none">
                        {logic.customers.map(c => <option key={c.id} value={c.id}>{c.nama}</option>)}
                     </select>
                  </div>

                  <div className="flex justify-between items-end mb-5">
                     <span className="text-[9px] text-zinc-500 font-black uppercase tracking-widest">Total Tagihan</span>
                     <span className={`text-3xl font-black italic tracking-tighter ${logic.salesMode === 'KANVAS' ? 'text-amber-500' : 'text-blue-500'}`}>Rp {totals.grandTotal.toLocaleString('id-ID')}</span>
                  </div>

                  <button onClick={logic.handleCheckout} disabled={logic.isProcessing} className={`w-full py-5 text-white font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl active:scale-95 transition-all shadow-xl disabled:opacity-50 ${logic.salesMode === 'KANVAS' ? 'bg-amber-600 shadow-amber-600/20' : 'bg-blue-600 shadow-blue-600/20'}`}>
                     {logic.isProcessing ? 'MEMPROSES...' : (logic.salesMode === 'KANVAS' ? 'Terima Uang Tunai' : 'Kirim Draf Ke Pusat')}
                  </button>
               </div>

            </div>
         </div>
      )}
    </div>
  );
};

export default KasirLapangan;
