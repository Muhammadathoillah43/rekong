import React, { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, increment } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

const InboundDock = ({ barangList, onClose }) => {
  const [inboundBasket, setInboundBasket] = useState([]);
  const [inboundSearch, setInboundSearch] = useState('');
  const [basketSearch, setBasketSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [notaId] = useState(`RCV-${Date.now()}`);
  const [activeTab, setActiveTab] = useState('PICKER');

  const addToInbound = (item) => {
    if (isProcessing) return;
    if (inboundBasket.find(x => x.id === item.id)) return;
    setInboundBasket([...inboundBasket, { ...item, qtyIn: '', expiredDate: '', prodDate: '' }]);
  };

  const handleProcessInbound = async () => {
    if (isProcessing) return;
    if (inboundBasket.length === 0) return alert("Peringatan: Keranjang Kosong!");
    const testPath = getTenantPath('test');
    if (testPath.includes('ERROR_NO_TENANT')) return alert("SECURITY ALERT: Sesi Perusahaan tidak valid. Silakan Re-login!");

    for (let item of inboundBasket) {
       if (!item.qtyIn || Number(item.qtyIn) <= 0) return alert(`QTY ${item.nama} tidak valid!`);
    }

    setIsProcessing(true);
    try {
      const updates = {};
      const tglServer = serverTimestamp();
      
      const pathHistory = getTenantPath(`History_Inbound/${notaId}`);
      updates[pathHistory] = { notaId, tipe: 'MASS_INJECTION', items: inboundBasket, status: 'COMMITTED', tanggal: tglServer };

      inboundBasket.forEach(item => {
        const qty = Number(item.qtyIn);
        const batchId = `LOT-${Date.now()}-${item.sku}`;
        const pathBarang = getTenantPath(`MasterData_Barang/${item.id}/stokGudang`);

        updates[pathBarang] = increment(qty);
        updates[getTenantPath(`MasterData_Barang/${item.id}/Batches/${batchId}`)] = { batchId, qty, hpp: Number(item.lastHpp) || 0, expiredDate: item.expiredDate || '-', prodDate: item.prodDate || '-', tanggalMasuk: tglServer };

        const ledgerKey = push(ref(database, getTenantPath('Stock_Ledger'))).key;
        updates[getTenantPath(`Stock_Ledger/${ledgerKey}`)] = { transaksiId: notaId, barangId: item.id, sku: item.sku, nama: item.nama, tipe: 'INBOUND', qty: qty, batchId, keterangan: `Inbound Massal (Vault)`, tanggal: tglServer };
      });

      await update(ref(database), updates);
      alert("INJECTION BERHASIL!");
      onClose();
    } catch (err) { alert(`SYSTEM FAILURE: ${err.message}`); } 
    finally { setIsProcessing(false); }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center animate-in fade-in duration-300">
       <div className="bg-zinc-950 w-full sm:max-w-4xl h-[95vh] sm:h-[85vh] rounded-t-3xl sm:rounded-[2rem] flex flex-col shadow-[0_-20px_50px_rgba(0,0,0,0.8)] border-t sm:border border-amber-500/30 overflow-hidden animate-in slide-in-from-bottom-full relative pb-safe">
          
          <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mt-3 mb-1 sm:hidden"></div>

          <div className="flex p-4 sm:p-6 border-b border-zinc-900 justify-between items-center bg-zinc-950 shrink-0">
             <h2 className="text-[12px] font-black text-amber-500 tracking-[0.3em] uppercase flex items-center gap-2">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 8l-9-4-9 4m18 0l-9 4m9-4v8l-9 4m-9-12l9 4m-9-4v8l9 4m0-8v8"/></svg>
               {isProcessing ? 'PROCESSING...' : 'Mass Injection'}
             </h2>
             <button onClick={onClose} disabled={isProcessing} className="bg-zinc-900 text-zinc-500 hover:text-white p-2 rounded-full disabled:opacity-30"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
          </div>

          <div className="flex border-b border-zinc-900 md:hidden shrink-0 bg-zinc-900/30">
             <button onClick={() => setActiveTab('PICKER')} className={`flex-1 py-4 text-[10px] font-black tracking-widest uppercase transition-all ${activeTab === 'PICKER' ? 'text-amber-500 border-b-2 border-amber-500 bg-zinc-900/80' : 'text-zinc-600'}`}>1. Vault Asset</button>
             <button onClick={() => setActiveTab('CART')} className={`flex-1 py-4 text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${activeTab === 'CART' ? 'text-amber-500 border-b-2 border-amber-500 bg-zinc-900/80' : 'text-zinc-600'}`}>
                2. Keranjang <span className={`px-1.5 py-0.5 rounded text-[8px] ${inboundBasket.length > 0 ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-500'}`}>{inboundBasket.length}</span>
             </button>
          </div>

          <div className="flex-1 flex flex-row min-h-0 overflow-hidden bg-zinc-950">
             
             {/* KIRI: VAULT PICKER */}
             <div className={`w-full md:w-[45%] flex-col p-4 md:p-6 border-r border-zinc-900 min-h-0 relative ${activeTab === 'PICKER' ? 'flex' : 'hidden md:flex'}`}>
                <input type="text" placeholder="CARI ASSET (NAMA / SKU)..." disabled={isProcessing} value={inboundSearch} onChange={(e) => setInboundSearch(e.target.value)} className="w-full shrink-0 bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-white text-xs font-bold outline-none focus:border-amber-500 mb-4 uppercase tracking-widest disabled:opacity-50 shadow-inner" />
                
                <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide pb-10">
                   {barangList?.filter(b => (b.nama || '').toUpperCase().includes(inboundSearch.toUpperCase()) || (b.sku || '').toUpperCase().includes(inboundSearch.toUpperCase())).map(b => (
                     <div key={b.id} onClick={() => addToInbound(b)} className={`p-4 border border-zinc-800 bg-zinc-900/30 rounded-2xl transition-all flex justify-between items-center group relative overflow-hidden shadow-sm ${isProcessing ? 'opacity-50' : 'hover:border-amber-500 hover:bg-zinc-900/80 cursor-pointer active:scale-95'}`}>
                        <div className={`absolute top-0 right-0 px-2 py-1 rounded-bl-lg text-[6px] font-black uppercase tracking-widest ${b.isFefo ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-500'}`}>{b.isFefo ? 'FEFO' : 'FIFO'}</div>
                        <div className="truncate pr-2 mt-1">
                           <p className="text-[9px] font-black text-amber-500/80 mb-0.5 truncate">{b.sku}</p>
                           <p className="text-xs font-bold text-zinc-300 group-hover:text-white uppercase truncate">{b.nama}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0 group-hover:bg-amber-500 group-hover:text-black group-hover:border-amber-500 shadow-md"><span className="text-xl font-bold leading-none mb-1">+</span></div>
                     </div>
                   ))}
                </div>
             </div>

             {/* KANAN: CART INJECTION */}
             <div className={`w-full md:w-[55%] flex-col p-4 md:p-6 bg-zinc-950 min-h-0 relative ${activeTab === 'CART' ? 'flex' : 'hidden md:flex'}`}>
                <input type="text" placeholder="FILTER DI KERANJANG..." value={basketSearch} disabled={isProcessing} onChange={(e) => setBasketSearch(e.target.value)} className="w-full shrink-0 bg-transparent border-b border-zinc-800 pb-3 text-amber-500 uppercase text-[10px] font-bold mb-5 focus:border-amber-500 outline-none tracking-widest z-10 disabled:opacity-50 placeholder:text-zinc-700" />
                
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-hide z-10">
                   {inboundBasket.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center opacity-20 py-10">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4 text-amber-500"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>
                        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-500">KERANJANG KOSONG</p>
                     </div>
                   ) : inboundBasket.filter(item => (item.nama || '').toUpperCase().includes(basketSearch.toUpperCase()) || (item.sku || '').toUpperCase().includes(basketSearch.toUpperCase())).map(item => (
                     <div key={item.id} className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-3 shadow-md">
                        <div className="flex justify-between items-start">
                           <div className="flex-1 min-w-0 pr-4">
                              <p className="text-xs font-bold text-white uppercase leading-tight mb-0.5">{item.nama}</p>
                              <p className="text-[8px] text-zinc-500 font-bold uppercase truncate">{item.sku}</p>
                           </div>
                           <button onClick={() => setInboundBasket(inboundBasket.filter(x => x.id !== item.id))} disabled={isProcessing} className="text-zinc-500 hover:text-red-500 bg-zinc-900 p-1.5 rounded-full border border-zinc-800 disabled:opacity-50"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                        </div>
                        
                        <div className="flex items-center justify-between border-t border-zinc-800/50 pt-3 mt-1 bg-zinc-950 p-2 rounded-xl border border-zinc-800/50 shadow-inner">
                           <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest pl-2">Kuantitas Masuk:</span>
                           <input type="number" inputMode="numeric" disabled={isProcessing} placeholder="0" value={item.qtyIn} onChange={(e) => { const val = e.target.value; setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, qtyIn: val === '' ? '' : Number(val)} : x)) }} className="w-24 bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-amber-500 text-center text-base font-black outline-none focus:border-amber-500 disabled:opacity-50" />
                        </div>

                        {item.isFefo && (
                           <div className="w-full bg-red-950/20 border border-red-900/30 p-3 rounded-xl flex flex-col gap-3">
                              <div className="flex items-center justify-between gap-2">
                                 <span className="text-[8px] font-black text-red-500 uppercase tracking-widest whitespace-nowrap">⚠️ Expired:</span>
                                 <input type="date" disabled={isProcessing} value={item.expiredDate || ''} onChange={(e) => setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, expiredDate: e.target.value} : x))} className="bg-zinc-950 border border-red-900/50 text-red-400 px-3 py-2 rounded-lg text-xs font-bold outline-none focus:border-red-500 w-full sm:w-auto" />
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                 <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">🏭 Produksi:</span>
                                 <input type="date" disabled={isProcessing} value={item.prodDate || ''} onChange={(e) => setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, prodDate: e.target.value} : x))} className="bg-zinc-950 border border-zinc-800 text-zinc-300 px-3 py-2 rounded-lg text-xs font-bold outline-none focus:border-amber-500 w-full sm:w-auto" />
                              </div>
                           </div>
                        )}
                     </div>
                   ))}
                </div>
                
                <div className="shrink-0 pt-2 border-t border-zinc-900">
                   <button onClick={handleProcessInbound} disabled={isProcessing || inboundBasket.length === 0} className={`w-full py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.3em] shadow-xl transition-all active:scale-95 ${isProcessing || inboundBasket.length === 0 ? 'bg-zinc-900 text-zinc-600 cursor-not-allowed border border-zinc-800' : 'bg-amber-500 text-black shadow-amber-500/20'}`}>
                      {isProcessing ? 'AUTHORIZING...' : 'EKSEKUSI DATA'}
                   </button>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};
export default InboundDock;
