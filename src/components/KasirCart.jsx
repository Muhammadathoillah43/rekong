import React from 'react';
import { Trash, ShoppingBag, ArrowLeft } from 'phosphor-react';

const KasirCart = ({ logic, totals }) => {
  return (
    <div className="w-full flex flex-col min-h-[80vh]">
      {/* 🛒 HEADER KERANJANG */}
      <div className="p-4 bg-zinc-950 flex justify-between items-center border-b border-zinc-900 sticky top-0 z-20">
         <button onClick={() => logic.setActiveTab('CATALOG')} className="flex items-center gap-2 text-amber-500 font-black uppercase text-[10px] tracking-widest">
            <ArrowLeft size={16} weight="bold" /> Kembali Belanja
         </button>
         <button onClick={() => logic.setCart([])} className="text-red-500 flex items-center gap-1 text-[9px] font-black uppercase">
            <Trash size={14} /> Kosongkan
         </button>
      </div>

      {/* 📜 LIST ITEM */}
      <div className="flex-1 p-4 space-y-3">
         {logic.cart.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center opacity-20">
               <ShoppingBag size={80} weight="thin" className="mb-4" />
               <p className="text-xs font-black uppercase tracking-[0.4em]">Keranjang Kosong</p>
            </div>
         ) : (
            logic.cart.map(item => (
               <div key={item.customId} className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-[2rem] shadow-lg flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                     <div className="flex-1 pr-4">
                        <h4 className="text-[11px] font-black text-white uppercase leading-tight">{item.nama}</h4>
                        <div className="flex gap-2 mt-1.5">
                           <span className="text-[7px] bg-zinc-800 px-2 py-0.5 rounded-full text-zinc-400 font-black uppercase">{item.varianUom}</span>
                           <span className={`text-[7px] px-2 py-0.5 rounded-full font-black uppercase ${item.stockSource === 'GUDANG' ? 'bg-blue-900/20 text-blue-400' : 'bg-amber-900/20 text-amber-500'}`}>
                              Source: {item.stockSource}
                           </span>
                        </div>
                     </div>
                     <div className="text-right">
                        <span className="text-xs font-black text-white block">
                           Rp {(Number(item.gross) || 0).toLocaleString('id-ID')}
                        </span>
                        <span className="text-[8px] text-zinc-500 font-bold uppercase">
                           @Rp {(Number(item.price) || 0).toLocaleString('id-ID')}
                        </span>
                     </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-zinc-800/50 pt-3">
                     <span className="text-[8px] text-zinc-600 font-black uppercase tracking-widest">Atur Jumlah</span>
                     <div className="flex items-center gap-5 bg-zinc-950 p-2 rounded-2xl border border-zinc-800">
                        <button onClick={() => logic.updateQty(item.customId, item.qty - 1)} className="w-8 h-8 flex items-center justify-center text-zinc-500 font-black text-xl active:text-red-500">-</button>
                        <span className="text-sm font-black text-white w-4 text-center">{item.qty}</span>
                        <button onClick={() => logic.updateQty(item.customId, item.qty + 1)} className="w-8 h-8 flex items-center justify-center text-zinc-500 font-black text-xl active:text-green-500">+</button>
                     </div>
                  </div>
               </div>
            ))
         )}
      </div>

      {/* 💰 FOOTER PEMBAYARAN */}
      <div className="p-6 bg-zinc-950 border-t border-zinc-900 sticky bottom-0 z-30 space-y-6 rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.9)]">
         <div className="flex justify-between items-end">
            <div className="flex flex-col">
               <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Total Tagihan</span>
               <span className="text-3xl font-black text-amber-500 italic tracking-tighter">
                  Rp {(Number(totals.grandTotal) || 0).toLocaleString('id-ID')}
               </span>
            </div>
            <div className="text-right">
               <span className="text-[7px] text-zinc-500 font-bold uppercase">Item: {logic.totalItemQty}</span>
            </div>
         </div>
         <button 
            onClick={logic.handleCheckout} 
            disabled={logic.cart.length === 0 || logic.isProcessing}
            className="w-full py-5 bg-amber-500 text-black rounded-3xl font-black uppercase text-xs tracking-widest shadow-[0_10px_30px_rgba(245,158,11,0.3)] active:scale-95 disabled:opacity-20 transition-all"
         >
            {logic.isProcessing ? 'MEMPROSES...' : 'KONFIRMASI BAYAR'}
         </button>
      </div>
    </div>
  );
};

export default KasirCart;
