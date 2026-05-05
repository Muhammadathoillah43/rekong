import React from 'react';
import { createPortal } from 'react-dom';
import { useOpname } from '../hooks/useOpname';
import OpnamePicker from '../components/OpnamePicker';
import OpnameCart from '../components/OpnameCart';

const Opname = () => {
  const logic = useOpname();

  return (
    <>
      <div className="flex-1 flex flex-col min-h-0 animate-in fade-in duration-300">
        
        {/* DESKTOP HEADER */}
        <div className="hidden md:flex justify-between items-end mb-6 pt-6 px-6 shrink-0 print:hidden">
          <div><h1 className="text-3xl font-light tracking-[0.4em] text-white uppercase">Audit<span className="text-amber-500 font-black italic">.</span></h1><p className="text-[9px] text-zinc-600 font-black tracking-[0.6em] mt-2 uppercase">Stock Opname & Reconciliation</p></div>
          <div className="flex bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 shadow-xl">
            <button onClick={()=>{logic.setViewMode('DRAFTING'); logic.setActiveTab('PICKER');}} className={`px-6 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${logic.viewMode==='DRAFTING'?'bg-amber-500 text-black':'text-zinc-500 hover:text-zinc-300'}`}>Opname Baru</button>
            <button onClick={()=>logic.setViewMode('HISTORY')} className={`px-6 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${logic.viewMode==='HISTORY'?'bg-amber-500 text-black':'text-zinc-500 hover:text-zinc-300'}`}>Berita Acara</button>
          </div>
        </div>

        {/* MOBILE STICKY TABS */}
        <div className="md:hidden flex flex-col gap-3 p-4 shrink-0 bg-zinc-950 sticky top-0 z-30 border-b border-zinc-900 shadow-2xl print:hidden">
          <div className="flex p-1 bg-zinc-900/50 rounded-xl border border-zinc-800">
            <button onClick={()=>{logic.setViewMode('DRAFTING'); logic.setActiveTab('PICKER');}} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-lg transition-all ${logic.viewMode==='DRAFTING'?'bg-amber-500 text-black shadow-md':'text-zinc-500'}`}>Opname Baru</button>
            <button onClick={()=>logic.setViewMode('HISTORY')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-lg transition-all ${logic.viewMode==='HISTORY'?'bg-amber-500 text-black shadow-md':'text-zinc-500'}`}>Berita Acara</button>
          </div>
          {logic.viewMode === 'DRAFTING' && (
            <div className="flex p-1 bg-zinc-900/30 rounded-xl border border-zinc-800">
              <button onClick={()=>logic.setActiveTab('PICKER')} className={`flex-1 py-2.5 text-[9px] font-black uppercase rounded-lg ${logic.activeTab==='PICKER'?'bg-zinc-800 text-amber-500':'text-zinc-600'}`}>1. Aset</button>
              <button onClick={()=>logic.setActiveTab('CART')} className={`flex-1 py-2.5 text-[9px] font-black uppercase rounded-lg relative ${logic.activeTab==='CART'?'bg-zinc-800 text-amber-500':'text-zinc-600'}`}>2. Hitung ({logic.cart.length})</button>
            </div>
          )}
        </div>

        {/* KONTEN UTAMA */}
        <div className="flex-1 bg-zinc-950 md:border md:border-zinc-900 w-full max-w-7xl mx-auto flex flex-col md:rounded-[2rem] shadow-2xl overflow-hidden pointer-events-auto print:hidden">
          {logic.viewMode === 'DRAFTING' ? (
            <div className="flex-1 flex flex-row min-h-0 overflow-hidden">
              <OpnamePicker logic={logic} />
              <OpnameCart logic={logic} />
            </div>
          ) : (
            <div className="flex-1 p-5 pb-24 md:p-8 overflow-y-auto space-y-4 scrollbar-hide">
               <h3 className="text-lg font-bold text-white uppercase tracking-widest mb-6 border-b border-zinc-800 pb-4">Dokumen BAST Opname</h3>
               {logic.historyData.map(d => (
                  <div key={d.opnameId} className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between gap-4 shadow-lg">
                     <div>
                        <div className="flex gap-2 mb-2"><span className="text-[8px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded">{new Date(d.waktu).toLocaleDateString('id-ID')}</span><span className="text-[10px] font-black text-amber-500">{d.opnameId}</span></div>
                        <p className="text-xs font-bold text-white uppercase mt-1">LOKASI: {d.lokasi}</p>
                        <p className="text-[9px] font-black text-zinc-500 uppercase mt-1">AUDITOR: {d.auditor}</p>
                     </div>
                     <div className="flex items-center">
                        <button onClick={()=>logic.openBAST(d)} className="px-5 py-2.5 bg-zinc-900 hover:bg-amber-500 text-zinc-400 hover:text-black rounded-lg text-[9px] font-black tracking-widest uppercase transition-all shadow-md w-full">CETAK BERITA ACARA</button>
                     </div>
                  </div>
               ))}
            </div>
          )}
        </div>
      </div>

      {/* PORTAL CETAK PDF BAST OPNAME */}
      {logic.showPreview && logic.previewData && createPortal(
        <div className="fixed inset-0 z-[999999] bg-zinc-950 flex flex-col animate-in fade-in print:bg-white text-black font-sans">
           <div className="flex-1 overflow-y-auto p-4 flex justify-center items-center print:p-0">
              <div className="bg-white w-full max-w-3xl min-h-[85vh] print:h-auto overflow-y-auto rounded-xl shadow-2xl p-8 print:p-0 print:shadow-none border border-zinc-300 print:border-none relative">
                 <div className="border-b-2 border-black pb-4 mb-6">
                    <h1 className="text-xl font-bold uppercase tracking-widest text-center">BERITA ACARA STOCK OPNAME (BAST)</h1>
                    <p className="text-center text-xs mt-1 font-bold">PT BERKAH JAYA ABADI</p>
                 </div>
                 
                 <div className="flex justify-between text-xs mb-8">
                    <div><p className="font-bold border-b border-black inline-block mb-1">LOKASI AUDIT:</p><p className="uppercase text-sm font-black">{logic.previewData.lokasi}</p></div>
                    <div className="text-right border border-black p-2"><p className="font-bold">ID DOKUMEN: {logic.previewData.opnameId}</p><p>TANGGAL: {new Date(logic.previewData.waktu).toLocaleDateString('id-ID')}</p></div>
                 </div>

                 <table className="w-full border-collapse border border-black text-[10px] mb-12">
                    <thead><tr className="bg-zinc-200"><th className="border border-black p-2 text-left">SKU & NAMA BARANG</th><th className="border border-black p-2 text-center">STOK SISTEM</th><th className="border border-black p-2 text-center">FISIK RIIL</th><th className="border border-black p-2 text-center">SELISIH</th><th className="border border-black p-2 text-left">TAG ALASAN</th></tr></thead>
                    <tbody>
                       {logic.previewData.items.map((i, idx) => {
                          const varQty = Number(i.stokFisik) - i.stokSistem;
                          return (
                             <tr key={idx}>
                                <td className="border border-black p-2"><p className="font-bold uppercase">{i.nama}</p><p className="text-[8px] text-zinc-600">{i.sku}</p></td>
                                <td className="border border-black p-2 text-center">{i.stokSistem}</td>
                                <td className="border border-black p-2 text-center font-bold">{i.stokFisik}</td>
                                <td className={`border border-black p-2 text-center font-black ${varQty < 0 ? 'text-red-600' : varQty > 0 ? 'text-blue-600' : ''}`}>{varQty > 0 ? `+${varQty}` : varQty}</td>
                                <td className="border border-black p-2 text-left">{i.reason || '-'}</td>
                             </tr>
                          )
                       })}
                    </tbody>
                 </table>

                 <div className="flex justify-between text-center text-xs mt-20 pt-8 border-t border-dashed border-black">
                    <div className="w-1/3"><p className="mb-16">Auditor / Checker,</p><p className="font-bold border-b border-black inline-block px-4">{logic.previewData.auditor}</p></div>
                    <div className="w-1/3"><p className="mb-16">Mengetahui (Manajer),</p><p className="font-bold border-b border-black inline-block px-4">SUPER ADMIN</p></div>
                 </div>
              </div>
           </div>
           
           <div className="bg-zinc-950 border-t border-zinc-800 p-4 flex justify-between items-center shrink-0 print:hidden text-white z-50">
              <button onClick={() => logic.setShowPreview(false)} className="px-5 py-2 text-zinc-400 text-xs font-black uppercase">Tutup</button>
              <button onClick={() => window.print()} className="px-6 py-3 bg-amber-500 text-black rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg">Cetak BAST</button>
           </div>
        </div>, document.body
      )}
    </>
  );
};

export default Opname;
