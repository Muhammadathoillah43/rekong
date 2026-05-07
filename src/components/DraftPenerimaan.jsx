import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { database } from '../firebaseConfig';
import { ref, set, serverTimestamp, onValue } from 'firebase/database';
import { toast } from 'react-hot-toast'; 

const DraftPenerimaan = ({ barangList, onClose }) => {
  const [viewMode, setViewMode] = useState('DRAFTING');
  const [draftHistory, setDraftHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('PICKER'); 

  const [inboundBasket, setInboundBasket] = useState([]);
  const [inboundSearch, setInboundSearch] = useState('');
  const [basketSearch, setBasketSearch] = useState('');
  const [pembawaBarang, setPembawaBarang] = useState('');
  const [nomorFaktur, setNomorFaktur] = useState(''); 
  const [historySearch, setHistorySearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [showPreview, setShowPreview] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [notaId] = useState(`RCV-FISIK-${Date.now()}`);
  const [notaDate] = useState(new Date().toLocaleString('id-ID'));

  const companyCode = localStorage.getItem('company_code');
  
  //  SENSOR KEAMANAN HPP
  const userRole = localStorage.getItem('userRole') || 'OWNER';
  const canViewHpp = ['OWNER', 'FINANCE', 'SUPER_ADMIN'].includes(userRole); 

  useEffect(() => {
    if (!companyCode) return;
    const historyRef = ref(database, `Workspaces/${companyCode}/Data/Draft_Penerimaan_Gudang`);
    const unsub = onValue(historyRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setDraftHistory(Object.values(data).sort((a, b) => b.notaId.localeCompare(a.notaId)));
      } else { 
        setDraftHistory([]); 
      }
    });
    return () => unsub();
  }, [companyCode]);

  const addToInbound = (item) => {
    if (isProcessing) return;
    if (inboundBasket.find(x => x.id === item.id)) {
      return toast.error("Aset sudah ada di surat jalan!");
    }
    // Pisahkan state input Dus Box Pcs agar tidak ada bug saat ngetik
    setInboundBasket([...inboundBasket, { ...item, inputDus: '', inputBox: '', inputPcs: '', expiredDate: '', prodDate: '' }]);
    toast.success(`${item.nama} dimasukkan.`);
  };

  const handleShowNewPreview = () => {
    if (inboundBasket.length === 0) return toast.error("Surat Jalan Kosong!");
    
    // Hitung QTY Final sebelum pratinjau
    const finalItems = inboundBasket.map(item => {
        const is3Level = item.tipeUom === '3_LEVEL' || (item.satuanTengah && item.satuanBesar);
        const konversiTengah = Number(item.konversiTengahKecil) || 1;
        const konversiBesar = is3Level ? (Number(item.konversiBesarTengah) || 1) * konversiTengah : (Number(item.konversiBesarKecil || item.konversi) || 1);
        const d = Number(item.inputDus) || 0;
        const b = Number(item.inputBox) || 0;
        const p = Number(item.inputPcs) || 0;
        return { ...item, qtyIn: (d * konversiBesar) + (b * konversiTengah) + p };
    });

    for (let item of finalItems) {
       if (item.qtyIn <= 0) return toast.error(`Kuantitas ${item.nama} belum diisi!`);
       if (item.isFefo && !item.expiredDate) return toast.error(`Peringatan: ${item.nama} wajib isi Expired Date!`);
    }
    setPreviewData({ notaId, notaDate, pembawaBarang, nomorFaktur, items: finalItems, isNew: true });
    setShowPreview(true);
  };

  const handleShowHistoryPreview = (draft) => {
    setPreviewData({ 
      notaId: draft.notaId, 
      notaDate: draft.tanggal ? new Date(draft.tanggal).toLocaleString('id-ID') : '-', 
      pembawaBarang: draft.pembawaBarang, 
      nomorFaktur: draft.nomorFakturVendor, 
      items: draft.items || [], 
      isNew: false 
    });
    setShowPreview(true);
  };

  const handleSaveToDatabase = async () => {
    if (isProcessing || isSaved) return;
    if (!companyCode) return toast.error("Sesi tidak valid! Silakan Relogin.");

    setIsProcessing(true);
    const loadId = toast.loading("Menyimpan Dokumen Draft...");

    try {
      await set(ref(database, `Workspaces/${companyCode}/Data/Draft_Penerimaan_Gudang/${previewData.notaId}`), {
        notaId: previewData.notaId, 
        pembawaBarang: previewData.pembawaBarang.toUpperCase() || 'ANONIM', 
        nomorFakturVendor: previewData.nomorFaktur.toUpperCase() || '-',
        items: previewData.items, 
        status: 'MENUNGGU_VALIDASI_MANAGEMENT', 
        tanggal: serverTimestamp()
      });
      
      setIsSaved(true);
      toast.success("DOKUMEN DRAFT TERSIMPAN!", { id: loadId, icon: '' });
    } catch (err) { 
      toast.error("ERROR: " + err.message, { id: loadId }); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  const formatRupiah = (angka) => {
     if (!angka) return '';
     return Number(angka).toLocaleString('id-ID');
  };

  if (showPreview && previewData) {
    return createPortal(
      <div className="fixed inset-0 z-[999999] bg-zinc-950 flex flex-col animate-in fade-in duration-300 print:bg-white pb-safe">
         <div className={`flex-1 flex justify-center items-center overflow-hidden p-4 md:p-8 print:p-0 print:block ${isFullscreen ? 'p-0' : ''}`}>
            <div className={`bg-white text-black relative flex flex-col print:w-full print:h-auto print:border-none ${isFullscreen ? 'w-full h-full' : 'w-full max-w-3xl h-[85vh] rounded-2xl shadow-2xl border-4 border-zinc-200'}`}>
               <button onClick={() => setIsFullscreen(!isFullscreen)} className="absolute top-4 right-4 bg-zinc-100 text-zinc-600 p-2 rounded-lg z-10 print:hidden font-black text-[10px] uppercase">X</button>
               <div className="flex-1 overflow-y-auto p-6 md:p-12">
                  <div className="border-b-2 border-black pb-4 mb-6 text-center">
                    <h1 className="text-xl font-bold uppercase tracking-widest">BUKTI PENERIMAAN FISIK</h1>
                  </div>
                  <div className="flex justify-between text-[10px] mb-8">
                     <div><p className="font-bold uppercase">{previewData.pembawaBarang || 'KURIR'}</p><p className="font-bold text-zinc-500">FAKTUR: {previewData.nomorFaktur}</p></div>
                     <div className="text-right"><p>{previewData.notaId}</p><p>{previewData.notaDate}</p></div>
                  </div>
                  <table className="w-full border-collapse border border-black text-[9px] mb-10">
                     <thead><tr className="bg-zinc-200"><th className="border border-black p-2 text-left">SKU</th><th className="border border-black p-2 text-left">NAMA</th><th className="border border-black p-2 text-center">PROD / EXP</th><th className="border border-black p-2 text-center">QTY TERKONVERSI</th></tr></thead>
                     <tbody>{previewData.items.map((i, idx) => (
                        <tr key={idx}>
                            <td className="border border-black p-2">{i.sku}</td>
                            <td className="border border-black p-2 uppercase">{i.nama}</td>
                            <td className="border border-black p-2 text-center">
                                <p className="text-[7px] text-zinc-500">P: {i.prodDate || '-'}</p>
                                <p className="font-bold text-red-600">E: {i.expiredDate || '-'}</p>
                            </td>
                            <td className="border border-black p-2 text-center font-bold text-base">{formatRupiah(i.qtyIn)} <span className="text-[7px] font-normal">{i.satuanKecil || 'PCS'}</span></td>
                        </tr>
                     ))}</tbody>
                  </table>
                  <div className="flex justify-between text-center text-[10px]"><div className="w-1/3"><p className="font-bold mb-12">PENGIRIM</p><p>( __________ )</p></div><div className="w-1/3"><p className="font-bold mb-12">GUDANG</p><p>( __________ )</p></div></div>
               </div>
            </div>
         </div>
         <div className="bg-zinc-950 border-t border-zinc-800 p-4 flex justify-between items-center shrink-0 print:hidden z-50">
            <button onClick={() => setShowPreview(false)} className="px-4 py-3 bg-zinc-900 rounded-xl text-zinc-400 text-[9px] uppercase font-black tracking-widest">Tutup</button>
            <div className="flex gap-2">
               {previewData.isNew && <button onClick={handleSaveToDatabase} disabled={isProcessing || isSaved} className={`px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg ${isSaved ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}`}>{isProcessing ? 'Menyimpan...' : isSaved ? 'Tersimpan ' : 'Simpan Draft'}</button>}
               <button onClick={() => window.print()} className="px-6 py-3 bg-amber-500 text-black rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg">Cetak Struk</button>
            </div>
         </div>
      </div>, document.body
    );
  }
  
  return (
    <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center animate-in fade-in duration-300">
       <div className="bg-zinc-950 w-full sm:max-w-4xl h-[95vh] sm:h-[85vh] rounded-t-3xl sm:rounded-[2rem] flex flex-col shadow-[0_-20px_50px_rgba(0,0,0,0.8)] border-t sm:border border-blue-500/30 overflow-hidden animate-in slide-in-from-bottom-full relative pb-safe">
          
          <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mt-3 mb-1 sm:hidden"></div>

          <div className="flex p-4 sm:p-6 border-b border-zinc-900 justify-between items-center bg-zinc-950 shrink-0">
             <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                <button onClick={() => setViewMode('DRAFTING')} className={`px-4 py-2 text-[9px] font-black tracking-widest uppercase rounded-lg transition-all ${viewMode === 'DRAFTING' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-500 hover:text-white'}`}>Drafting</button>
                <button onClick={() => setViewMode('HISTORY')} className={`px-4 py-2 text-[9px] font-black tracking-widest uppercase rounded-lg transition-all ${viewMode === 'HISTORY' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-500 hover:text-white'}`}>Riwayat</button>
             </div>
             <button onClick={onClose} className="bg-zinc-900 text-zinc-500 hover:text-white p-2 rounded-full">X</button>
          </div>

          {viewMode === 'DRAFTING' ? (
             <div className="flex-1 flex flex-col min-h-0 bg-zinc-950">
                <div className="flex border-b border-zinc-900 md:hidden shrink-0 bg-zinc-900/30">
                   <button onClick={() => setActiveTab('PICKER')} className={`flex-1 py-4 text-[10px] font-black tracking-widest uppercase transition-all ${activeTab === 'PICKER' ? 'text-amber-500 border-b-2 border-amber-500 bg-zinc-900/80' : 'text-zinc-600'}`}>1. Vault Asset</button>
                   <button onClick={() => setActiveTab('CART')} className={`flex-1 py-4 text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${activeTab === 'CART' ? 'text-amber-500 border-b-2 border-amber-500 bg-zinc-900/80' : 'text-zinc-600'}`}>
                      2. Surat Jalan <span className={`px-1.5 py-0.5 rounded text-[8px] ${inboundBasket.length > 0 ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-500'}`}>{inboundBasket.length}</span>
                   </button>
                </div>

                <div className="flex-1 flex flex-row min-h-0 overflow-hidden">
                   
                   {/* KIRI: VAULT PICKER (SMART CARD) */}
                   <div className={`w-full md:w-[45%] flex-col p-4 md:p-6 border-r border-zinc-900 min-h-0 relative ${activeTab === 'PICKER' ? 'flex' : 'hidden md:flex'}`}>
                      <input type="text" placeholder="CARI ASSET (NAMA / SKU)..." value={inboundSearch} onChange={(e) => setInboundSearch(e.target.value)} className="w-full shrink-0 bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-white text-xs font-bold outline-none focus:border-amber-500 mb-4 uppercase tracking-widest shadow-inner" />
                      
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

                            const stokGudang = Number(b.stokGudang) || 0;
                            const stokToko = Number(b.stokToko || b.stokEtalase) || 0;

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
                                        <span className={`text-[9px] font-black ${stokGudang === 0 ? 'text-red-500' : 'text-amber-500'}`}>{formatStok(stokGudang)}</span>
                                     </div>
                                     <div className="flex flex-col">
                                        <span className="text-[6px] text-zinc-500 font-bold uppercase tracking-widest mb-0.5">Sisa Rak</span>
                                        <span className={`text-[9px] font-black ${stokToko === 0 ? 'text-zinc-600' : 'text-green-400'}`}>{formatStok(stokToko)}</span>
                                     </div>
                                  </div>
                                  
                                  {/* SENSOR KEAMANAN HPP */}
                                  <div className="mt-3 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/50 flex justify-between items-center shadow-inner">
                                     <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Modal Tercatat</span>
                                     <span className={`text-[8px] font-black ${canViewHpp ? 'text-blue-400' : 'text-red-500 flex items-center gap-1'}`}>
                                        {canViewHpp ? `Rp ${formatRupiah(b.lastHpp || 0)} / ${b.satuanKecil || 'PCS'}` : ' RESTRICTED'}
                                     </span>
                                  </div>
                               </div>
                            );
                         })}
                      </div>
                   </div>

                   {/* KANAN: CART DRAFTING */}
                   <div className={`w-full md:w-[55%] flex-col p-4 md:p-6 bg-zinc-950 min-h-0 relative ${activeTab === 'CART' ? 'flex' : 'hidden md:flex'}`}>
                      <div className="grid grid-cols-2 gap-3 shrink-0 mb-4 z-10">
                         <div>
                            <label className="text-[8px] text-zinc-500 uppercase font-black tracking-widest mb-1.5 ml-1 block">NAMA KURIR/PENGIRIM</label>
                            <input type="text" placeholder="Ketik Nama..." value={pembawaBarang} onChange={(e) => setPembawaBarang(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-white py-3 px-3.5 rounded-xl focus:border-amber-500 outline-none text-[10px] font-bold uppercase" />
                         </div>
                         <div>
                            <label className="text-[8px] text-zinc-500 uppercase font-black tracking-widest mb-1.5 ml-1 block">NOMOR FAKTUR</label>
                            <input type="text" placeholder="INV-000" value={nomorFaktur} onChange={(e) => setNomorFaktur(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-amber-500 py-3 px-3.5 rounded-xl focus:border-amber-500 outline-none text-[10px] font-black uppercase" />
                         </div>
                      </div>
                      <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-hide z-10 border-t border-zinc-900 pt-4">
                         {inboundBasket.length === 0 ? (<div className="h-full flex flex-col items-center justify-center opacity-20 py-10"><p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500">SURAT JALAN KOSONG</p></div>) : 
                          inboundBasket.map(item => {
                            const is3Level = item.tipeUom === '3_LEVEL' || (item.satuanTengah && item.satuanBesar);
                            const konversiTengah = Number(item.konversiTengahKecil) || 1;
                            const konversiBesar = is3Level ? (Number(item.konversiBesarTengah) || 1) * konversiTengah : (Number(item.konversiBesarKecil || item.konversi) || 1);

                            const d = Number(item.inputDus) || 0;
                            const b = Number(item.inputBox) || 0;
                            const p = Number(item.inputPcs) || 0;
                            const autoTotalPcs = (d * konversiBesar) + (b * konversiTengah) + p;

                            return (
                            <div key={item.id} className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-3 shadow-md">
                               <div className="flex justify-between items-start">
                                  <div className="flex-1 pr-4">
                                     <p className="text-xs font-bold text-white uppercase mb-0.5 leading-tight">{item.nama}</p>
                                     <p className="text-[8px] text-zinc-500 font-bold tracking-widest uppercase">{item.sku}</p>
                                  </div>
                                  <button onClick={() => setInboundBasket(inboundBasket.filter(x => x.id !== item.id))} className="text-zinc-500 hover:text-red-500 bg-zinc-900 p-1.5 rounded-full border border-zinc-800">X</button>
                               </div>
                               
                               {/* INPUT MULTI-UNIT (LANCAR DIKETIK) */}
                               <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/50 shadow-inner mt-1">
                                  <span className="text-[7px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Pencatatan Fisik:</span>
                                  <div className="grid grid-cols-3 gap-2">
                                     {item.satuanBesar ? (
                                        <div className="flex flex-col">
                                           <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1">{item.satuanBesar}</label>
                                           <input 
                                              type="text" inputMode="numeric" 
                                              value={item.inputDus} 
                                              onChange={e => {
                                                 const val = e.target.value.replace(/\D/g, '');
                                                 setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, inputDus: val} : x))
                                              }} 
                                              className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-blue-400 text-center text-xs font-black outline-none focus:border-blue-500" placeholder="0" 
                                           />
                                        </div>
                                     ) : <div/>}
                                     {is3Level && item.satuanTengah ? (
                                        <div className="flex flex-col">
                                           <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1">{item.satuanTengah}</label>
                                           <input 
                                              type="text" inputMode="numeric" 
                                              value={item.inputBox} 
                                              onChange={e => {
                                                 const val = e.target.value.replace(/\D/g, '');
                                                 setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, inputBox: val} : x))
                                              }} 
                                              className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-emerald-400 text-center text-xs font-black outline-none focus:border-emerald-500" placeholder="0" 
                                           />
                                        </div>
                                     ) : <div/>}
                                     <div className="flex flex-col">
                                        <label className="text-[6px] text-zinc-500 font-bold uppercase mb-1">{item.satuanKecil || 'PCS'}</label>
                                        <input 
                                           type="text" inputMode="numeric" 
                                           value={item.inputPcs} 
                                           onChange={e => {
                                              const val = e.target.value.replace(/\D/g, '');
                                              setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, inputPcs: val} : x))
                                           }} 
                                           className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-amber-500 text-center text-xs font-black outline-none focus:border-amber-500" placeholder="0" 
                                        />
                                     </div>
                                  </div>
                                  <div className="mt-2 text-right">
                                     <span className="text-[6px] text-zinc-500 uppercase font-bold">Total Terkonversi: </span>
                                     <span className="text-[10px] font-black text-white">{formatRupiah(autoTotalPcs)} {item.satuanKecil || 'PCS'}</span>
                                  </div>
                               </div>

                               {item.isFefo && (
                                <div className="w-full bg-red-950/20 border border-red-900/30 p-3 rounded-xl flex flex-col gap-3 mt-1">
                                    <div className="flex items-center justify-between gap-2"><span className="text-[8px] font-black text-red-500 uppercase tracking-widest"> Expired:</span><input type="date" value={item.expiredDate || ''} onChange={(e) => setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, expiredDate: e.target.value} : x))} className="bg-zinc-950 border border-red-900/50 text-red-400 px-3 py-2 rounded-lg text-xs font-bold outline-none focus:border-red-500 w-full sm:w-auto" /></div>
                                    <div className="flex items-center justify-between gap-2 border-t border-red-900/20 pt-2"><span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest"> Produksi:</span><input type="date" value={item.prodDate || ''} onChange={(e) => setInboundBasket(inboundBasket.map(x => x.id === item.id ? {...x, prodDate: e.target.value} : x))} className="bg-zinc-950 border border-zinc-800 text-zinc-300 px-3 py-2 rounded-lg text-xs font-bold outline-none focus:border-amber-500 w-full sm:w-auto" /></div>
                                </div>
                               )}
                            </div>
                          )})}
                      </div>
                      
                      <div className="shrink-0 pt-2 border-t border-zinc-900">
                         <button onClick={handleShowNewPreview} className="w-full py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.3em] bg-blue-600 text-white shadow-xl shadow-blue-600/20 active:scale-95 transition-transform">
                            PRATINJAU & TAHAN DRAFT
                         </button>
                      </div>
                   </div>
                </div>
             </div>
          ) : (
             <div className="flex-1 flex flex-col p-4 sm:p-8 bg-zinc-900/20 animate-in fade-in overflow-hidden">
                <div className="flex flex-col justify-between items-start gap-3 mb-6">
                   <h3 className="text-lg font-black tracking-widest text-amber-500 uppercase">Riwayat Draft Fisik</h3>
                   <input type="text" placeholder="CARI FAKTUR / KURIR..." value={historySearch} onChange={(e) => setHistorySearch(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white text-[10px] font-bold outline-none uppercase transition-colors focus:border-amber-500" />
                </div>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
                   {draftHistory.filter(d => (d.nomorFakturVendor || '').toUpperCase().includes(historySearch.toUpperCase()) || (d.pembawaBarang || '').toUpperCase().includes(historySearch.toUpperCase())).map((draft, idx) => (
                      <div key={idx} className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl hover:border-amber-500/50 transition-all flex flex-col sm:flex-row justify-between gap-4 shadow-lg group">
                         <div>
                            <div className="flex items-center gap-2 mb-2">
                               <span className="text-[8px] font-black bg-zinc-800 text-zinc-400 px-2 py-1 rounded uppercase tracking-widest">{new Date(draft.tanggal).toLocaleDateString('id-ID')}</span>
                               <span className="text-[10px] font-black text-amber-500 tracking-widest">{draft.notaId}</span>
                            </div>
                            <h4 className="text-sm font-bold text-white uppercase mt-1">{draft.pembawaBarang}</h4>
                            <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1">Faktur: {draft.nomorFakturVendor}</p>
                         </div>
                         <div className="flex items-end sm:items-center">
                            <button onClick={() => handleShowHistoryPreview(draft)} className="px-5 py-3 bg-zinc-900 hover:bg-amber-500 border border-zinc-800 hover:border-amber-500 text-zinc-400 hover:text-black rounded-xl text-[9px] font-black tracking-widest uppercase transition-all shadow-lg w-full sm:w-auto">LIHAT DETAIL</button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}
       </div>
    </div>
  );
};
export default DraftPenerimaan;
            