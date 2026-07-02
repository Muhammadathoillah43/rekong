import React, { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, increment } from 'firebase/database';
import { toast } from 'react-hot-toast'; 

const InboundDock = ({ barangList, onClose }) => {
  const [inboundBasket, setInboundBasket] = useState([]);
  const [inboundSearch, setInboundSearch] = useState('');
  const [basketSearch, setBasketSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [notaId] = useState(`MIG-${Date.now()}`); 
  const [activeTab, setActiveTab] = useState('PICKER');
  const [targetLocation, setTargetLocation] = useState('GUDANG'); 

  const companyCode = localStorage.getItem('company_code');
  const userRole = localStorage.getItem('userRole') || 'OWNER';
  const canViewHpp = ['OWNER', 'FINANCE', 'SUPER_ADMIN'].includes(userRole); 

  useEffect(() => {
    setInboundBasket([]);
  }, [targetLocation]);

  const addToInbound = (item) => {
    if (isProcessing) return;
    if (inboundBasket.find(x => x.id === item.id)) return toast.error("Aset sudah ada di keranjang!");
    
    // DETEKSI SATUAN LEBIH PINTAR (Meski tipeUom tidak tersimpan sempurna)
    const is3Level = item.tipeUom === '3_LEVEL' || (item.satuanTengah && item.satuanBesar);
    const konversiTengah = Number(item.konversiTengahKecil) || 1;
    const konversiBesar = is3Level ? (Number(item.konversiBesarTengah) || 1) * konversiTengah : (Number(item.konversiBesarKecil || item.konversi) || 1);
    const isGudang = targetLocation === 'GUDANG' && item.satuanBesar;

    const hppPCS = Number(item.lastHpp) || 0;
    const jualPCS = Number(item.hargaJual || item.harga) || 0;
    const jualGrosir = Number(item.hargaGrosir) || (jualPCS * konversiBesar);

    setInboundBasket([...inboundBasket, { 
      ...item, 
      inputDus: '', inputBox: '', inputPcs: '', //  DIPISAH AGAR NGETIK LANCAR
      newHpp: isGudang && hppPCS ? hppPCS * konversiBesar : (hppPCS || ''), 
      newHargaJual: isGudang && jualGrosir ? jualGrosir : (jualPCS || ''), 
      expiredDate: '', prodDate: '' 
    }]);
    toast.success(`${item.nama} ditambahkan.`);
  };

  const handleProcessInbound = async () => {
    if (isProcessing) return;
    if (inboundBasket.length === 0) return toast.error("Keranjang Kosong!");
    if (!companyCode) return toast.error("Sesi tidak valid. Silakan Re-login!");

    setIsProcessing(true);
    const loadId = toast.loading(`Migrasi Data ke ${targetLocation}...`);

    try {
      const updates = {};
      const tglServer = serverTimestamp();
      
      // Hitung QTY Final sebelum commit
      const finalItems = inboundBasket.map(item => {
         const is3Level = item.tipeUom === '3_LEVEL' || (item.satuanTengah && item.satuanBesar);
         const konversiTengah = Number(item.konversiTengahKecil) || 1;
         const konversiBesar = is3Level ? (Number(item.konversiBesarTengah) || 1) * konversiTengah : (Number(item.konversiBesarKecil || item.konversi) || 1);
         const d = Number(item.inputDus) || 0;
         const b = Number(item.inputBox) || 0;
         const p = Number(item.inputPcs) || 0;
         return { ...item, totalQtyFinal: (d * konversiBesar) + (b * konversiTengah) + p, konversiBesar };
      });

      // Validasi QTY
      for (let item of finalItems) {
         if (item.totalQtyFinal <= 0) throw new Error(`Total Kuantitas ${item.nama} harus diisi!`);
         if (!item.newHargaJual || Number(item.newHargaJual) <= 0) throw new Error(`Harga Jual ${item.nama} kosong!`);
      }

      const pathHistory = `Workspaces/${companyCode}/Data/History_Inbound/${notaId}`;
      updates[pathHistory] = { notaId, tipe: 'DATA_MIGRATION', target: targetLocation, items: finalItems, status: 'COMMITTED', tanggal: tglServer };

      finalItems.forEach(item => {
        const qty = item.totalQtyFinal;
        const hppInput = Number(item.newHpp) || 0;
        const hargaJualInput = Number(item.newHargaJual) || 0;
        const batchId = `LOT-${Date.now()}-${item.sku}`;
        
        let hppPerPcs = hppInput;
        const targetField = targetLocation === 'GUDANG' ? 'stokGudang' : 'stokToko';
        const pathBarang = `Workspaces/${companyCode}/Data/Products/${item.id}`;

        if (targetLocation === 'GUDANG' && item.satuanBesar && item.konversiBesar > 1) {
            hppPerPcs = hppInput / item.konversiBesar; 
            updates[`${pathBarang}/hargaGrosir`] = hargaJualInput; 
        } else {
            updates[`${pathBarang}/hargaJual`] = hargaJualInput; 
        }

        updates[`${pathBarang}/${targetField}`] = increment(qty);
        updates[`${pathBarang}/lastHpp`] = hppPerPcs; 
        
        updates[`${pathBarang}/Batches/${batchId}`] = { 
          batchId, qty, hpp: hppPerPcs, expiredDate: item.expiredDate || '-', prodDate: item.prodDate || '-', tanggalMasuk: tglServer, lokasiAwal: targetLocation 
        };

        const ledgerKey = push(ref(database, `Workspaces/${companyCode}/Data/Stock_Ledger`)).key;
        updates[`Workspaces/${companyCode}/Data/Stock_Ledger/${ledgerKey}`] = { 
          transaksiId: notaId, barangId: item.id, sku: item.sku, nama: item.nama, 
          tipe: 'MIGRASI_AWAL', qty: qty, batchId, keterangan: `Setup Awal (${targetLocation})`, tanggal: tglServer 
        };
      });

      await update(ref(database), updates);
      toast.success(`DATA MIGRATION SUKSES!`, { id: loadId, icon: '' });
      onClose();
    } catch (err) { 
      toast.error(err.message, { id: loadId }); 
    } finally {
      setIsProcessing(false); 
    }
  };

  // HELPER FORMAT RUPIAH SAAT NGETIK
  const formatRupiah = (angka) => {
     if (!angka) return '';
     return Number(angka).toLocaleString('id-ID');
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center animate-in fade-in duration-300">
       <div className="bg-zinc-950 w-full sm:max-w-4xl h-[95vh] sm:h-[85vh] rounded-t-3xl sm:rounded-[2rem] flex flex-col shadow-2xl border-t sm:border border-amber-500/30 overflow-hidden animate-in slide-in-from-bottom-full relative pb-safe">
          
          <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mt-3 mb-1 sm:hidden"></div>

          <div className="flex p-4 sm:p-6 border-b border-zinc-900 justify-between items-center bg-zinc-950 shrink-0">
             <h2 className="text-[12px] font-black text-amber-500 tracking-[0.3em] uppercase">
               {isProcessing ? 'PROCESSING...' : 'Data Migration Tool'}
             </h2>
             <button onClick={onClose} disabled={isProcessing} className="bg-zinc-900 text-zinc-500 hover:text-white p-2 rounded-full disabled:opacity-30">X</button>
          </div>

          <div className="flex bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 mx-4 sm:mx-6 mt-4 shadow-inner shrink-0">
             <button onClick={()=>setTargetLocation('GUDANG')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${targetLocation==='GUDANG'?'bg-amber-500 text-black shadow-lg':'text-zinc-500'}`}>Masuk Vault (Gudang)</button>
             <button onClick={()=>setTargetLocation('ETALASE')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${targetLocation==='ETALASE'?'bg-green-500 text-black shadow-lg':'text-zinc-500'}`}>Langsung Rak (Toko)</button>
          </div>

          <div className="flex border-b border-zinc-900 md:hidden shrink-0 bg-zinc-900/30 mt-2">
             <button onClick={() => setActiveTab('PICKER')} className={`flex-1 py-4 text-[10px] font-black uppercase ${activeTab === 'PICKER' ? 'text-amber-500 border-b-2 border-amber-500 bg-zinc-900/80' : 'text-zinc-600'}`}>1. Pilih Asset</button>
             <button onClick={() => setActiveTab('CART')} className={`flex-1 py-4 text-[10px] font-black uppercase ${activeTab === 'CART' ? 'text-amber-500 border-b-2 border-amber-500 bg-zinc-900/80' : 'text-zinc-600'}`}>2. Keranjang ({inboundBasket.length})</button>
          </div>

          <div className="flex-1 flex flex-row min-h-0 overflow-hidden bg-zinc-950">
             
             {/* KIRI: VAULT PICKER (KARTU PINTAR) */}
             <div className={`w-full md:w-[45%] flex-col p-4 md:p-6 border-r border-zinc-900 min-h-0 relative ${activeTab === 'PICKER' ? 'flex' : 'hidden md:flex'}`}>
                <input type="text" placeholder="CARI ASSET (NAMA / SKU)..." disabled={isProcessing} value={inboundSearch} onChange={(e) => setInboundSearch(e.target.value)} className="w-full shrink-0 bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-white text-xs font-bold outline-none focus:border-amber-500 mb-4 uppercase tracking-widest disabled:opacity-50 shadow-inner" />
                
                <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide pb-10">
                   {barangList?.filter(b => (b.nama || '').toUpperCase().includes(inboundSearch.toUpperCase()) || (b.sku || '').toUpperCase().includes(inboundSearch.toUpperCase())).map(b => {
                      const formatStok = (totalPcs) => {
                         if (!totalPcs || totalPcs === 0) return `0 ${b.satuanKecil || 'PCS'}`;
                         const is3Lvl = b.tipeUom === '3_LEVEL' || (b.satuanTengah && b.satuanBesar);
                         if (is3Lvl) {
                            const isiMid = Number(b.konversiTengahKecil) || 1;
                            const isiBig = (Number(b.konversiBesarTengah) || 1) * isiMid; 
                            const dus = Math.floor(totalPcs / isiBig);
                            const sisa = totalPcs % isiBig;
                            const box = Math.floor(sisa / isiMid);
                            const pcs = sisa % isiMid;
                            let str = [];
                            if (dus > 0) str.push(`${dus} ${b.satuanBesar}`);
                            if (box > 0) str.push(`${box} ${b.satuanTengah}`);
                            if (pcs > 0) str.push(`${pcs} ${b.satuanKecil}`);
                            return str.join(' ');
                         } else {
                            const konv = Number(b.konversiBesarKecil || b.konversi) || 1;
                            const dus = Math.floor(totalPcs / konv);
                            const pcs = totalPcs % konv;
                            let str = [];
                            if (dus > 0) str.push(`${dus} ${b.satuanBesar || 'DUS'}`);
                            if (pcs > 0) str.push(`${pcs} ${b.satuanKecil || 'PCS'}`);
                            return str.join(' ');
                         }
                      };

                      return (
                         <div key={b.id} onClick={() => addToInbound(b)} className={`p-4 border border-zinc-800 bg-zinc-900/40 rounded-[1.5rem] flex flex-col group relative shadow-md ${isProcessing ? 'opacity-50' : 'hover:border-amber-500 hover:bg-zinc-900/80 cursor-pointer active:scale-95 transition-all duration-300'}`}>
                            <div className={`absolute top-0 right-0 px-2 py-1 rounded-bl-xl text-[6px] font-black uppercase tracking-widest ${b.isFefo ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-500'}`}>{b.isFefo ? 'FEFO' : 'FIFO'}</div>
                            
                            <div className="flex justify-between items-start mb-3">
                               <div className="truncate pr-2 mt-1">
                                  <p className="text-[9px] font-black text-amber-500/80 mb-0.5 truncate">{b.sku}</p>
                                  <p className="text-xs font-bold text-zinc-300 group-hover:text-white uppercase truncate">{b.nama}</p>
                               </div>
                               <div className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0 group-hover:bg-amber-500 group-hover:text-black font-bold shadow-inner">+</div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-1 border-t border-zinc-800/50 pt-3">
                               <div className="flex flex-col">
                                  <span className="text-[6px] text-zinc-500 font-bold uppercase tracking-widest mb-0.5">Sisa Vault</span>
                                  <span className={`text-[9px] font-black ${Number(b.stokGudang) === 0 ? 'text-red-500' : 'text-amber-500'}`}>{formatStok(Number(b.stokGudang))}</span>
                               </div>
                               <div className="flex flex-col">
                                  <span className="text-[6px] text-zinc-500 font-bold uppercase tracking-widest mb-0.5">Sisa Rak</span>
                                  <span className={`text-[9px] font-black ${Number(b.stokToko) === 0 ? 'text-zinc-600' : 'text-green-400'}`}>{formatStok(Number(b.stokToko))}</span>
                               </div>
                            </div>
                            
                            <div className="mt-3 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/50 flex justify-between items-center shadow-inner">
                               <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Modal</span>
                               <span className={`text-[8px] font-black ${canViewHpp ? 'text-blue-400' : 'text-red-500 flex items-center gap-1'}`}>
                                  {canViewHpp ? `${formatRupiah(b.lastHpp)} / ${b.satuanKecil || 'PCS'}` : ' RESTRICTED'}
                               </span>
                            </div>
                         </div>
                      );
                   })}
                </div>
             </div>

             {/* KANAN: CART INJECTION */}
             <div className={`w-full md:w-[55%] flex-col p-4 md:p-6 bg-zinc-950 min-h-0 relative ${activeTab === 'CART' ? 'flex' : 'hidden md:flex'}`}>
                <input type="text" placeholder="FILTER DI KERANJANG..." value={basketSearch} disabled={isProcessing} onChange={(e) => setBasketSearch(e.target.value)} className="w-full shrink-0 bg-transparent border-b border-zinc-800 pb-3 text-amber-500 uppercase text-[10px] font-bold mb-5 focus:border-amber-500 outline-none tracking-widest z-10 disabled:opacity-50 placeholder:text-zinc-700" />
                
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-hide z-10">
                   {inboundBasket.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center opacity-20 py-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-500">KERANJANG KOSONG</p>
                     </div>
                   ) : inboundBasket.filter(item => (item.nama || '').toUpperCase().includes(basketSearch.toUpperCase()) || (item.sku || '').toUpperCase().includes(basketSearch.toUpperCase())).map(item => {
                     
                     //  DETEKSI LEVEL PINTAR (Meski database lama kurang rapi)
                     const is3Level = item.tipeUom === '3_LEVEL' || (item.satuanTengah && item.satuanBesar);
                     const konversiTengah = Number(item.konversiTengahKecil) || 1;
                     const konversiBesar = is3Level ? (Number(item.konversiBesarTengah) || 1) * konversiTengah : (Number(item.konversiBesarKecil || item.konversi) || 1);
                     const activeUnit = targetLocation === 'GUDANG' && item.satuanBesar ? item.satuanBesar : (item.satuanKecil || 'PCS');

                     // HITUNG REALTIME DISPLAY
                     const d = Number(item.inputDus) || 0;
                     const b = Number(item.inputBox) || 0;
                     const p = Number(item.inputPcs) || 0;
                     const autoTotalPcs = (d * konversiBesar) + (b * konversiTengah) + p;

                     return (
                     <div key={item.id} className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-3 shadow-md">
                        <div className="flex justify-between items-start">
                           <div className="flex-1 min-w-0 pr-4">
                              <p className="text-xs font-bold text-white uppercase leading-tight mb-0.5">{item.nama}</p>
                              <p className="text-[8px] text-zinc-500 font-bold uppercase truncate">{item.sku}</p>
                           </div>
                           <button onClick={() => setInboundBasket(inboundBasket.filter(x => x.id !== item.id))} disabled={isProcessing} className="text-zinc-500 hover:text-red-500 bg-zinc-900 p-1.5 rounded-full border border-zinc-800 disabled:opacity-50">X</button>
                        </div>

                        {/*  SETUP HARGA DENGAN FORMAT RUPIAH */}
                        <div className="grid grid-cols-2 gap-3 mt-1 pb-3 border-b border-zinc-800/50">
                           <div>
                              <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1 block tracking-widest">HPP (Modal / {activeUnit})</label>
                              <div className="flex items-center bg-zinc-950 border border-zinc-700 rounded-lg p-2 focus-within:border-amber-500 shadow-inner">
                                 <span className="text-[8px] text-zinc-500 mr-1.5 font-black">Rp</span>
                                 <input 
                                    type="text" inputMode="numeric" disabled={isProcessing} 
                                    value={formatRupiah(item.newHpp)} 
                                    onChange={e => {
                                       const val = e.target.value.replace(/\D/g, '');
                                       setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, newHpp: val} : x))
                                    }} 
                                    className="w-full bg-transparent text-amber-500 text-xs font-black outline-none" placeholder="0" 
                                 />
                              </div>
                           </div>
                           <div>
                              <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1 block tracking-widest">Harga Jual / {activeUnit}</label>
                              <div className="flex items-center bg-zinc-950 border border-zinc-700 rounded-lg p-2 focus-within:border-green-500 shadow-inner">
                                 <span className="text-[8px] text-zinc-500 mr-1.5 font-black">Rp</span>
                                 <input 
                                    type="text" inputMode="numeric" disabled={isProcessing} 
                                    value={formatRupiah(item.newHargaJual)} 
                                    onChange={e => {
                                       const val = e.target.value.replace(/\D/g, '');
                                       setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, newHargaJual: val} : x))
                                    }} 
                                    className="w-full bg-transparent text-green-400 text-xs font-black outline-none" placeholder="0" 
                                 />
                              </div>
                           </div>
                        </div>
                        
                        
                        {/*  SETUP KUANTITAS STOK (INPUT BEBAS HAMBATAN) */}
                        <div className={`p-3 rounded-xl border border-zinc-800/50 shadow-inner ${targetLocation === 'GUDANG' ? 'bg-amber-950/10' : 'bg-green-950/10'}`}>
                           <span className={`text-[7px] font-black uppercase tracking-widest mb-2 block ${targetLocation === 'GUDANG' ? 'text-amber-500' : 'text-green-500'}`}>
                              Injeksi Fisik ke {targetLocation}:
                           </span>
                           <div className="grid grid-cols-3 gap-2">
                              {item.satuanBesar ? (
                                 <div className="flex flex-col">
                                    <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1">{item.satuanBesar}</label>
                                    <input 
                                       type="text" inputMode="numeric" disabled={isProcessing} 
                                       value={item.inputDus} 
                                       onChange={e => {
                                          const val = e.target.value.replace(/\D/g, '');
                                          setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, inputDus: val} : x))
                                       }} 
                                       className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-blue-400 text-center text-xs font-black outline-none focus:border-blue-500 disabled:opacity-50" placeholder="0" 
                                    />
                                 </div>
                              ) : <div/>}
                              {is3Level && item.satuanTengah ? (
                                 <div className="flex flex-col">
                                    <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1">{item.satuanTengah}</label>
                                    <input 
                                       type="text" inputMode="numeric" disabled={isProcessing} 
                                       value={item.inputBox} 
                                       onChange={e => {
                                          const val = e.target.value.replace(/\D/g, '');
                                          setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, inputBox: val} : x))
                                       }} 
                                       className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-emerald-400 text-center text-xs font-black outline-none focus:border-emerald-500 disabled:opacity-50" placeholder="0" 
                                    />
                                 </div>
                              ) : <div/>}
                              <div className="flex flex-col">
                                 <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1">{item.satuanKecil || 'PCS'}</label>
                                 <input 
                                    type="text" inputMode="numeric" disabled={isProcessing} 
                                    value={item.inputPcs} 
                                    onChange={e => {
                                       const val = e.target.value.replace(/\D/g, '');
                                       setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, inputPcs: val} : x))
                                    }} 
                                    className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-amber-500 text-center text-xs font-black outline-none focus:border-amber-500 disabled:opacity-50" placeholder="0" 
                                 />
                              </div>
                           </div>
                           <div className="mt-2 text-right">
                              <span className="text-[6px] text-zinc-500 uppercase font-bold">Total Terkonversi: </span>
                              <span className="text-[10px] font-black text-white">{formatRupiah(autoTotalPcs)} {item.satuanKecil || 'PCS'}</span>
                           </div>
                        </div>

                        {/* FEFO DATE */}
                        {item.isFefo && (
                           <div className="w-full bg-red-950/20 border border-red-900/30 p-3 rounded-xl flex flex-col gap-3 mt-1">
                              <div className="flex items-center justify-between gap-2">
                                 <span className="text-[8px] font-black text-red-500 uppercase tracking-widest whitespace-nowrap"> Expired:</span>
                                 <input type="date" disabled={isProcessing} value={item.expiredDate || ''} onChange={(e) => setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, expiredDate: e.target.value} : x))} className="bg-zinc-950 border border-red-900/50 text-red-400 px-3 py-2 rounded-lg text-xs font-bold outline-none focus:border-red-500 w-full sm:w-auto" />
                              </div>
                              <div className="flex items-center justify-between gap-2 border-t border-red-900/20 pt-2">
                                 <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap"> Produksi:</span>
                                 <input type="date" disabled={isProcessing} value={item.prodDate || ''} onChange={(e) => setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, prodDate: e.target.value} : x))} className="bg-zinc-950 border border-zinc-800 text-zinc-300 px-3 py-2 rounded-lg text-xs font-bold outline-none focus:border-amber-500 w-full sm:w-auto" />
                              </div>
                           </div>
                        )}
                     </div>
                   )})}
                </div>
                
                <div className="shrink-0 pt-2 border-t border-zinc-900">
                   <button onClick={handleProcessInbound} disabled={isProcessing || inboundBasket.length === 0} className={`w-full py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.3em] shadow-xl transition-all active:scale-95 ${isProcessing || inboundBasket.length === 0 ? 'bg-zinc-900 text-zinc-600 border border-zinc-800' : 'bg-amber-500 text-black shadow-amber-500/20'}`}>
                      {isProcessing ? 'AUTHORIZING...' : `MIGRASI KE ${targetLocation}`}
                   </button>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};
export default InboundDock;