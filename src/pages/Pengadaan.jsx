import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePengadaan } from '../hooks/usePengadaan';
import AssetPicker from '../components/AssetPicker';
import ProcurementCart from '../components/ProcurementCart';

const Pengadaan = () => {
  const logic = usePengadaan();
  const [visibleHistory, setVisibleHistory] = useState(5);
  const [showSearch, setShowSearch] = useState(false);
  const totals = logic.calculateTotals();

  const filteredHistory = logic.historyData.filter(d => (d.supplier||'').toUpperCase().includes(logic.historySearch.toUpperCase()));
  const displayedHistory = filteredHistory.slice(0, visibleHistory);

  // ==========================================
  // 📜 LAYAR 1: RIWAYAT (HISTORY)
  // ==========================================
  if (logic.viewMode === 'HISTORY') {
    return (
      <div className="flex flex-col h-full w-full bg-zinc-950 animate-in slide-in-from-right-4 duration-300">
         <div className="shrink-0 p-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-950 sticky top-0 z-20 shadow-xl">
            <button onClick={() => logic.setViewMode('DRAFTING')} className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase active:scale-90 transition-transform">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
               Kembali ke Pengadaan
            </button>
            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Buku Riwayat</span>
         </div>

         <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 pb-32 overscroll-contain bg-zinc-900/10">
            <input type="text" placeholder="CARI NAMA VENDOR..." value={logic.historySearch} onChange={(e) => { logic.setHistorySearch(e.target.value); setVisibleHistory(5); }} className="w-full bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl text-[10px] uppercase tracking-widest font-black text-white outline-none focus:border-amber-500 shadow-inner mb-4" />
            {displayedHistory.map((data, idx) => (
               <div key={idx} className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between gap-4 shadow-lg hover:border-amber-500/50 transition-colors">
                  <div>
                     <div className="flex items-center gap-2 mb-2">
                        <span className={`text-[8px] px-2 py-1 rounded font-black tracking-widest ${data.tipe === 'INBOUND' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/20 text-blue-400'}`}>{data.tipe === 'INBOUND' ? 'BARANG MASUK' : 'DRAFT P.O'}</span>
                        <span className="text-[10px] font-black text-zinc-300">{data.notaId}</span>
                     </div>
                     <h4 className="text-sm font-bold text-white uppercase">{data.supplier}</h4>
                     <p className="text-[9px] text-zinc-500 uppercase mt-1 tracking-widest">Faktur: {data.faktur}</p>
                  </div>
                  <div className="flex items-end sm:items-center gap-4">
                     <div className="text-right hidden sm:block">
                        <p className="text-[8px] text-zinc-500 uppercase mb-1">Total Tagihan</p>
                        <p className="text-sm font-black text-amber-500">Rp {(data.totals?.grandTotal || 0).toLocaleString('id-ID')}</p>
                     </div>
                     <button onClick={() => logic.openFaktur(data)} className="px-5 py-2.5 bg-zinc-900 hover:bg-amber-500 text-zinc-400 hover:text-black rounded-lg text-[9px] font-black tracking-widest uppercase transition-all shadow-md w-full sm:w-auto border border-zinc-800">BUKA FAKTUR</button>
                  </div>
               </div>
            ))}
            {visibleHistory < filteredHistory.length && <button onClick={() => setVisibleHistory(prev => prev + 5)} className="w-full py-4 mt-6 bg-zinc-900/50 border border-zinc-800 text-amber-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-900 transition-colors">Load More...</button>}
         </div>

         {/* 🖨️ PORTAL CETAK DOKUMEN PDF (BISA INBOUND / PO) */}
         {logic.showPreview && logic.previewData && createPortal(
           <div className="fixed inset-0 z-[999999] bg-zinc-950 flex flex-col animate-in fade-in print:bg-white text-black font-sans">
              <div className="flex-1 overflow-y-auto p-4 md:p-12 print:p-0 flex justify-center bg-zinc-900/50 print:bg-white">
                 <div className="bg-white w-full max-w-[210mm] min-h-[297mm] print:h-auto rounded-sm shadow-2xl p-10 md:p-16 print:p-0 print:shadow-none relative text-[11px] leading-relaxed">
                    
                    <div className="flex justify-between items-start border-b-4 border-black pb-6 mb-8">
                       <div>
                          <h1 className="text-3xl font-black tracking-tighter uppercase mb-1">OBSIDIAN<span className="text-zinc-400">MARKET</span></h1>
                          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">PT BERKAH JAYA ABADI - Supply Chain</p>
                       </div>
                       <div className="text-right">
                          <h2 className={`text-2xl font-bold uppercase tracking-widest italic ${logic.previewData.tipe === 'INBOUND' ? 'text-amber-600' : 'text-blue-600'}`}>{logic.previewData.tipe === 'INBOUND' ? 'Goods Receipt' : 'Purchase Order'}</h2>
                          <p className="font-black text-sm">{logic.previewData.notaId}</p>
                          <p className="text-[9px] uppercase text-zinc-500 mt-1">Status: {logic.previewData.status}</p>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-12 mb-10">
                       <div className="space-y-4">
                          <div><p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest border-b border-zinc-100 mb-1">Vendor / Supplier</p><p className="text-sm font-bold uppercase">{logic.previewData.supplier}</p><p className="text-zinc-500 mt-0.5">Ref. Faktur: {logic.previewData.faktur}</p></div>
                          <div><p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest border-b border-zinc-100 mb-1">Shipping To / Alamat Kirim</p><p className="font-bold uppercase text-[9px]">Gudang Utama (Central Vault)</p></div>
                       </div>
                       <div className="bg-zinc-50 p-4 rounded-xl space-y-3 border border-zinc-100">
                          <div className="flex justify-between"><span className="text-zinc-400 font-bold uppercase text-[8px]">Tgl Cetak:</span><span className="font-bold">{new Date(logic.previewData.waktu).toLocaleDateString('id-ID')}</span></div>
                          <div className="flex justify-between"><span className="text-zinc-400 font-bold uppercase text-[8px]">Mata Uang:</span><span className="font-bold text-green-700">IDR (Rupiah)</span></div>
                          <div className="flex justify-between"><span className="text-zinc-400 font-bold uppercase text-[8px]">Metode Pembayaran:</span><span className="font-bold uppercase">{logic.previewData.payment?.method}</span></div>
                       </div>
                    </div>

                    <table className="w-full mb-10 border-t-2 border-black">
                       <thead>
                          <tr className="bg-zinc-100 text-left">
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest w-[15%]">SKU</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest w-[40%]">Item Description</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest text-center">Qty</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest text-right">Unit Price (HPP)</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest text-right">Subtotal</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-zinc-200">
                          {logic.previewData.items.map((i, idx) => {
                            const q = Number(i.qtyInput)||0; const tagihan = Number(i.totalTagihanInput)||0;
                            // Sembunyikan harga Jual Grosir sepenuhnya dari dokumen
                            const hpp = logic.previewData.tipe === 'INBOUND' ? (tagihan/q) : tagihan;
                            const sub = logic.previewData.tipe === 'INBOUND' ? tagihan : (q * hpp);
                            return (
                             <tr key={idx} className="group">
                                <td className="p-3 font-mono text-[9px] text-zinc-500">{i.sku}</td>
                                <td className="p-3"><p className="font-bold uppercase text-[10px] mb-0.5">{i.nama}</p></td>
                                <td className="p-3 text-center font-bold">{q} {i.satuanBesar}</td>
                                <td className="p-3 text-right text-zinc-600">{hpp.toLocaleString('id-ID')}</td>
                                <td className="p-3 text-right font-black">Rp {sub.toLocaleString('id-ID')}</td>
                             </tr>
                            );
                          })}
                       </tbody>
                    </table>

                    <div className="flex justify-end pr-3">
                       <div className="w-[300px] space-y-1.5">
                          <div className="flex justify-between text-zinc-500"><span className="text-[8px] uppercase font-bold">Total Gross (Pre-Tax):</span><span>Rp {logic.previewData.totals?.totalGross?.toLocaleString('id-ID')}</span></div>
                          <div className="flex justify-between text-zinc-500"><span className="text-[8px] uppercase font-bold">Global Discount:</span><span>- Rp {logic.previewData.totals?.discGlobalNominal?.toLocaleString('id-ID')}</span></div>
                          <div className="flex justify-between text-zinc-500"><span className="text-[8px] uppercase font-bold italic">VAT / PPN:</span><span>+ Rp {logic.previewData.totals?.ppnNominal?.toLocaleString('id-ID')}</span></div>
                          <div className="flex justify-between py-3 border-t-2 border-black mt-2"><span className="text-[10px] font-black uppercase">Grand Total:</span><span className="text-lg font-black text-black">Rp {logic.previewData.totals?.grandTotal?.toLocaleString('id-ID')}</span></div>
                       </div>
                    </div>
                 </div>
              </div>
              
              <div className="bg-zinc-950 border-t border-zinc-800 p-4 flex justify-between items-center shrink-0 print:hidden text-white z-50 pb-8 md:pb-4 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                 <button onClick={() => logic.setShowPreview(false)} className="px-6 py-4 text-zinc-400 text-xs font-black uppercase tracking-widest active:scale-90 transition-transform">Kembali</button>
                 <button onClick={() => window.print()} className="px-10 py-4 bg-amber-500 text-black rounded-xl text-[10px] font-black uppercase tracking-[0.3em] shadow-lg shadow-amber-500/20 active:scale-95 transition-all">Cetak Dokumen</button>
              </div>
           </div>, document.body
         )}
      </div>
    );
  }

  // ==========================================
  // 🛒 LAYAR 2: KERANJANG PENGADAAN (CART)
  // ==========================================
  if (logic.activeTab === 'CART') {
    return (
      <div className="flex flex-col h-full w-full bg-zinc-950 animate-in slide-in-from-right-4 duration-300">
         <div className="shrink-0 p-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-950 sticky top-0 z-20 shadow-xl">
            <button onClick={() => logic.setActiveTab('PICKER')} className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase active:scale-90 transition-transform">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
               Katalog
            </button>
            <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
               <button onClick={()=>logic.setTransactionMode('INBOUND')} className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${logic.transactionMode==='INBOUND' ? 'bg-amber-500 text-black' : 'text-zinc-500'}`}>Terima Aset</button>
               <button onClick={()=>logic.setTransactionMode('PO')} className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${logic.transactionMode==='PO' ? 'bg-blue-500 text-white' : 'text-zinc-500'}`}>Buat P.O</button>
            </div>
         </div>
         <ProcurementCart logic={logic} totals={totals} />
      </div>
    )
  }

  // ==========================================
  // 📋 LAYAR 3: KATALOG (PICKER DEFAULT)
  // ==========================================
  return (
     <div className="flex flex-col h-full w-full bg-zinc-950 animate-in fade-in duration-300 pb-24 md:pb-0">
        <div className="shrink-0 px-5 py-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20 shadow-lg">
           <div><h1 className="text-xl font-black italic tracking-tighter text-amber-500 uppercase leading-none">Supply<span className="text-white">.</span></h1></div>
           <div className="flex items-center gap-4">
              <button onClick={() => setShowSearch(!showSearch)} className={`active:scale-90 transition-all ${showSearch ? 'text-amber-500' : 'text-zinc-400 hover:text-amber-500'}`}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg></button>
              <button onClick={() => logic.setViewMode('HISTORY')} className="active:scale-90 transition-all text-zinc-400 hover:text-amber-500 mr-1"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></button>
           </div>
        </div>

        {showSearch && (
           <div className="shrink-0 p-3 bg-zinc-900/50 border-b border-zinc-900 animate-in slide-in-from-top-2">
              <input autoFocus type="text" placeholder="CARI NAMA ATAU SKU BARANG..." value={logic.searchPicker} onChange={e => logic.setSearchPicker(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 px-4 text-white text-[10px] font-black uppercase tracking-widest outline-none focus:border-amber-500/50 shadow-inner" />
           </div>
        )}

        <AssetPicker logic={logic} />
        
        {/* FAB KERANJANG MELAYANG (MOBILE) */}
        <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:w-80 z-30 animate-in slide-in-from-bottom-10">
           <button onClick={() => logic.setActiveTab('CART')} className={`w-full ${logic.transactionMode==='INBOUND'?'bg-amber-500 text-black':'bg-blue-600 text-white'} p-4 rounded-full shadow-[0_20px_40px_rgba(0,0,0,0.5)] flex justify-between items-center active:scale-95 transition-transform border border-white/20`}>
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-black/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <span className="font-black">{logic.cart.length}</span>
                 </div>
                 <div className="text-left">
                    <p className="text-[8px] font-black uppercase tracking-widest opacity-80">{logic.transactionMode==='INBOUND'?'Revisi Pengadaan':'Draft PO Baru'}</p>
                    <p className="text-sm font-black italic tracking-tighter">Rp {totals.grandTotal.toLocaleString('id-ID')}</p>
                 </div>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
           </button>
        </div>
     </div>
  );
};
export default Pengadaan;
