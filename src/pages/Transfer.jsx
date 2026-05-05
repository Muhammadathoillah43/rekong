import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTransfer } from '../hooks/useTransfer';
import TransferPicker from '../components/TransferPicker';
import TransferCart from '../components/TransferCart';
import { MagnifyingGlass, Package, Truck, FilePdf } from 'phosphor-react';

const Transfer = () => {
  const logic = useTransfer();
  const [showSearch, setShowSearch] = useState(false);

  // ==========================================
  //  LAYAR 1: RIWAYAT (HISTORY)
  // ==========================================
  if (logic.viewMode === 'HISTORY') {
    return (
      <div className="flex flex-col h-full w-full bg-zinc-950 animate-in slide-in-from-right-4 duration-300">
         <div className="shrink-0 p-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-950 sticky top-0 z-20 shadow-xl">
            <button onClick={() => logic.setViewMode('DRAFTING')} className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase active:scale-90 transition-transform">
               Kembali ke Mutasi
            </button>
            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Riwayat Mutasi</span>
         </div>

         <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 pb-32 bg-zinc-900/10">
            <input type="text" placeholder="CARI ID / CABANG..." value={logic.historySearch} onChange={e => logic.setHistorySearch(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl text-[10px] uppercase font-black text-white outline-none focus:border-amber-500" />
            
            {logic.historyData.filter(d => (d.notaId||'').includes(logic.historySearch) || (d.tujuan||'').includes(logic.historySearch.toUpperCase())).map((data, idx) => (
               <div key={idx} className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between gap-4 shadow-lg">
                  <div>
                     <div className="flex items-center gap-2 mb-2">
                        <span className={`text-[8px] px-2 py-1 rounded font-black tracking-widest ${data.tipe === 'ETALASE' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{data.tipe === 'ETALASE' ? 'PECAH KE ETALASE' : 'SURAT JALAN CABANG'}</span>
                        <span className="text-[10px] font-black text-zinc-300">{data.notaId}</span>
                     </div>
                     <h4 className="text-sm font-bold text-white uppercase">Tujuan: {data.tujuan}</h4>
                     <p className="text-[9px] text-zinc-500 uppercase mt-1 tracking-widest">{data.items?.length} Jenis Barang Diproses</p>
                  </div>
                  <div className="flex items-end sm:items-center">
                     <button onClick={() => { logic.setPreviewData(data); logic.setShowPreview(true); }} className="px-5 py-2.5 bg-zinc-900 hover:bg-amber-500 text-zinc-400 hover:text-black rounded-lg text-[9px] font-black tracking-widest uppercase transition-all shadow-md">BUKA DOKUMEN</button>
                  </div>
               </div>
            ))}
         </div>

         {/*  PORTAL CETAK SURAT JALAN (TANPA HARGA JUAL) */}
         {logic.showPreview && logic.previewData && createPortal(
           <div className="fixed inset-0 z-[999999] bg-zinc-950 flex flex-col animate-in fade-in print:bg-white text-black font-sans">
              <div className="flex-1 overflow-y-auto p-4 md:p-12 print:p-0 flex justify-center bg-zinc-900/50 print:bg-white">
                 <div className="bg-white w-full max-w-[210mm] min-h-[297mm] print:h-auto rounded-sm shadow-2xl p-10 md:p-16 print:p-0 relative text-[11px] leading-relaxed">
                    
                    <div className="flex justify-between items-start border-b-4 border-black pb-6 mb-8">
                       <div>
                          <h1 className="text-3xl font-black tracking-tighter uppercase mb-1">OBSIDIAN<span className="text-zinc-400">MARKET</span></h1>
                          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Logistics & Supply Chain</p>
                       </div>
                       <div className="text-right">
                          <h2 className="text-2xl font-bold uppercase tracking-widest italic text-black">
                             {logic.previewData.tipe === 'ETALASE' ? 'BUKTI MUTASI STOK' : 'SURAT JALAN (DELIVERY)'}
                          </h2>
                          <p className="font-black text-sm mt-1">{logic.previewData.notaId}</p>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-12 mb-10 border border-zinc-300 p-4 rounded-xl">
                       <div>
                          <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">Dikirim Ke / Tujuan:</p>
                          <p className="text-sm font-bold uppercase text-black">{logic.previewData.tujuan}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">Kurir / Armada:</p>
                          <p className="text-sm font-bold uppercase text-black">{logic.previewData.kurir}</p>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase">{logic.previewData.platNomor}</p>
                       </div>
                    </div>

                    <table className="w-full mb-10 border-t-2 border-black">
                       <thead>
                          <tr className="bg-zinc-100 text-left">
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest w-[20%]">SKU Barcode</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest w-[50%]">Nama Barang</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest text-center">Qty (Dus/Karton)</th>
                             <th className="p-3 text-[8px] font-black uppercase tracking-widest text-center">Total (Pcs)</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-zinc-200">
                          {logic.previewData.items.map((i, idx) => (
                             <tr key={idx} className="group">
                                <td className="p-3 font-mono text-[10px] text-black font-bold">{i.sku}</td>
                                <td className="p-3 font-bold uppercase text-[10px]">{i.nama}</td>
                                <td className="p-3 text-center font-black text-sm">{i.qtyTransferBesar} <span className="text-[8px] font-normal">{i.satuanBesar}</span></td>
                                <td className="p-3 text-center font-bold text-zinc-600">{i.qtyTransferBesar * i.multiplier} {i.satuanKecil}</td>
                             </tr>
                          ))}
                       </tbody>
                    </table>

                    <div className="mt-20 text-[9px] text-zinc-400">
                       <div className="flex justify-between text-center uppercase font-bold text-black">
                          <div className="w-[180px] border-t-2 border-zinc-300 pt-3">Kepala Gudang</div>
                          <div className="w-[180px] border-t-2 border-zinc-300 pt-3">{logic.previewData.kurir !== '-' ? 'Kurir / Supir' : 'Staff Etalase'}</div>
                          <div className="w-[180px] border-t-2 border-zinc-300 pt-3">Penerima Barang</div>
                       </div>
                    </div>
                 </div>
              </div>
              
              <div className="bg-zinc-950 border-t border-zinc-800 p-4 flex justify-between items-center shrink-0 print:hidden text-white z-50">
                 <button onClick={() => logic.setShowPreview(false)} className="px-6 py-3 text-zinc-400 text-xs font-black uppercase tracking-widest">Tutup</button>
                 <button onClick={() => window.print()} className="px-8 py-3 bg-amber-500 text-black rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/20"><FilePdf weight="fill" className="inline mr-2" size={16}/> Cetak Surat Jalan</button>
              </div>
           </div>, document.body
         )}
      </div>
    );
  }

  // ==========================================
  //  LAYAR KERANJANG & KATALOG
  // ==========================================
  return (
     <div className="flex flex-col h-full w-full bg-zinc-950 animate-in fade-in duration-300 pb-24 md:pb-0">
        
        {/* HEADER */}
        <div className="shrink-0 px-4 py-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20 shadow-lg">
           <div>
              <h1 className="text-xl font-black italic tracking-tighter text-amber-500 uppercase leading-none">Mutasi<span className="text-white">.</span></h1>
           </div>

           <div className="flex items-center gap-3">
              <button onClick={() => setShowSearch(!showSearch)} className="text-zinc-400 hover:text-amber-500"><MagnifyingGlass size={20} weight="bold"/></button>
              <button onClick={() => logic.setViewMode('HISTORY')} className="text-zinc-400 hover:text-amber-500 font-black text-[9px] uppercase tracking-widest border border-zinc-800 px-3 py-1.5 rounded-lg">Riwayat</button>
              
              <button onClick={() => logic.setActiveTab(logic.activeTab === 'PICKER' ? 'CART' : 'PICKER')} className="flex items-center gap-2 bg-amber-500 text-black px-3 py-1.5 rounded-lg active:scale-95 transition-all shadow-lg">
                 <Package size={16} weight="fill"/>
                 <span className="text-[10px] font-black uppercase tracking-widest">{logic.cart.length} Item</span>
              </button>
           </div>
        </div>

        {/* SEARCH BAR (TOGGLE) */}
        {showSearch && logic.activeTab === 'PICKER' && (
           <div className="shrink-0 p-3 bg-zinc-900/50 border-b border-zinc-900">
              <input autoFocus type="text" placeholder="CARI BARANG GUDANG..." value={logic.searchPicker} onChange={e => logic.setSearchPicker(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-white text-[10px] font-black uppercase tracking-widest outline-none focus:border-amber-500/50" />
           </div>
        )}

        {/* AREA KONTEN (PICKER ATAU CART) */}
        {logic.activeTab === 'PICKER' ? <TransferPicker logic={logic} /> : <TransferCart logic={logic} />}

     </div>
  );
};
export default Transfer;
