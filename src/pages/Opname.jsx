import React from 'react';
import { createPortal } from 'react-dom';
import { useOpname } from '../hooks/useOpname';
import { usePermission } from '../hooks/usePermission'; // 🛡️ SENSOR CCTV
import OpnamePicker from '../components/OpnamePicker';
import OpnameCart from '../components/OpnameCart';
import DeniedUI from '../components/DeniedUI';
import { X, Printer, FileText, PlusCircle } from 'phosphor-react';

const Opname = ({ userRole }) => {
  const logic = useOpname();
  const perms = usePermission(userRole, 'opname'); // 🛡️ IZIN OPNAME

  if (!perms.read && !perms.loading) return <DeniedUI module="Stock Opname" />;

  return (
    <div className="w-full flex flex-col h-full">
      
      {/* 🚀 SUB-HEADER TAB (Hanya muncul jika diizinkan baca) */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-30 border-b border-zinc-900 flex gap-2">
         <button onClick={()=>{logic.setViewMode('DRAFTING'); logic.setActiveTab('PICKER');}} className={`flex-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${logic.viewMode==='DRAFTING' ? 'bg-amber-500 text-black shadow-lg' : 'bg-zinc-900 text-zinc-500'}`}>
            <PlusCircle size={16} weight="fill"/> Opname Baru
         </button>
         <button onClick={()=>logic.setViewMode('HISTORY')} className={`flex-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${logic.viewMode==='HISTORY' ? 'bg-amber-500 text-black shadow-lg' : 'bg-zinc-900 text-zinc-500'}`}>
            <FileText size={16} weight="fill"/> Berita Acara
         </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {logic.viewMode === 'DRAFTING' ? (
          <div className="flex-1 flex flex-col md:flex-row min-h-0 w-full">
            <OpnamePicker logic={logic} />
            <OpnameCart logic={logic} perms={perms} />
          </div>
        ) : (
          <div className="flex-1 p-4 space-y-3 overflow-y-auto pb-40">
             {logic.historyData.map(d => (
                <div key={d.opnameId} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-[2rem] flex justify-between items-center shadow-xl">
                   <div>
                      <div className="flex gap-2 mb-1.5 items-center">
                         <span className="text-[7px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full font-black">{new Date(d.waktu).toLocaleDateString('id-ID')}</span>
                         <span className="text-[9px] font-black text-amber-500">{d.opnameId}</span>
                      </div>
                      <h3 className="text-white font-black text-[10px] uppercase">LOKASI: {d.lokasi}</h3>
                      <p className="text-[7px] text-zinc-500 font-bold uppercase mt-1">CHECKER: {d.auditor}</p>
                   </div>
                   <button onClick={()=>logic.openBAST(d)} className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-amber-500 active:scale-90 transition-all shadow-lg"><Printer size={20} weight="fill"/></button>
                </div>
             ))}
          </div>
        )}
      </div>

      {/* 🧾 PORTAL BAST (Tetap Sama) */}
      {logic.showPreview && logic.previewData && createPortal(
         <div className="fixed inset-0 z-[200] bg-zinc-950 flex flex-col animate-in fade-in">
            <div className="flex-1 overflow-y-auto p-4 flex justify-center bg-zinc-900/50">
               <div className="bg-white w-full max-w-2xl min-h-[11in] p-12 shadow-2xl text-black font-serif print:p-0">
                  <div className="border-b-4 border-black pb-4 mb-8 text-center">
                     <h1 className="text-2xl font-black uppercase">Berita Acara Stock Opname</h1>
                     <p className="text-[10px] font-bold mt-1">PT BERKAH JAYA ABADI - OBSIDIAN MARKET SYSTEM</p>
                  </div>
                  <table className="w-full border-collapse border-2 border-black text-[10px]">
                     <thead><tr className="bg-zinc-200">
                        <th className="border-2 border-black p-2">ITEM</th>
                        <th className="border-2 border-black p-2 text-center">SISTEM</th>
                        <th className="border-2 border-black p-2 text-center">FISIK</th>
                        <th className="border-2 border-black p-2 text-center">VAR</th>
                        <th className="border-2 border-black p-2">REASON</th>
                     </tr></thead>
                     <tbody>
                        {logic.previewData.items.map((i, idx) => (
                           <tr key={idx}>
                              <td className="border border-black p-2 font-bold uppercase">{i.nama}</td>
                              <td className="border border-black p-2 text-center">{i.stokSistem}</td>
                              <td className="border border-black p-2 text-center font-black">{i.stokFisik}</td>
                              <td className="border border-black p-2 text-center">{Number(i.stokFisik) - i.stokSistem}</td>
                              <td className="border border-black p-2 italic">{i.reason || '-'}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
            <div className="p-4 bg-zinc-950 border-t border-zinc-900 flex justify-between gap-4">
               <button onClick={() => logic.setShowPreview(false)} className="flex-1 py-3 bg-zinc-900 text-white rounded-xl font-black text-[10px] uppercase">Tutup</button>
               <button onClick={() => window.print()} className="flex-1 py-3 bg-amber-500 text-black rounded-xl font-black text-[10px] uppercase shadow-lg shadow-amber-500/20">Cetak Laporan</button>
            </div>
         </div>, document.body
      )}
    </div>
  );
};

export default Opname;
