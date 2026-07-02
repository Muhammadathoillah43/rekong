import React, { useState } from 'react';
import { useGudang } from '../hooks/useGudang';
import { usePermission } from '../hooks/usePermission'; // 🛡️ SENSOR CCTV
import SkuRegistry from '../components/SkuRegistry';
import InboundDock from '../components/InboundDock';
import DraftPenerimaan from '../components/DraftPenerimaan';
import DeniedUI from '../components/DeniedUI';
import { Trash, PencilSimple, Plus, Package, ClipboardText, DownloadSimple } from 'phosphor-react';

const Gudang = ({ userRole }) => {
  const logic = useGudang(userRole);
  const perms = usePermission(userRole, 'gudang'); // 🛡️ AMBIL IZIN GUDANG
  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');
  const [visibleCount, setVisibleCount] = useState(15);

  // 1. SINKRONISASI KEAMANAN (Banting Pintu Jika Tidak Diizinkan)
  if (!perms.read && !perms.loading) return <DeniedUI module="Gudang Utama (Vault)" />;

  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 100) {
      if (visibleCount < logic.items.length) setVisibleCount(prev => prev + 10); 
    }
  };

  const displayedItems = logic.items.slice(0, visibleCount);

  return (
    <div className="w-full flex flex-col h-full bg-zinc-950">
      
      {/* 🚀 STICKY HEADER & ACTION BAR */}
      <div className="shrink-0 p-4 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-20 border-b border-zinc-900 flex flex-col gap-3">
        <div className="flex items-center gap-3">
           <div className="relative flex-1">
              <input 
                type="text" placeholder="CARI NAMA ASSET ATAU SKU..." 
                value={logic.searchTerm} onChange={(e) => { logic.setSearchTerm(e.target.value); setVisibleCount(15); }} 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3.5 pl-4 pr-4 text-white text-[10px] font-black uppercase tracking-widest outline-none focus:border-amber-500 shadow-inner placeholder:text-zinc-600" 
              />
           </div>
           
           {/* 🛡️ IZIN CREATE: Tombol Draft & Inbound Hanya Muncul Jika Diizinkan */}
           {perms.create && (
              <div className="flex gap-2 shrink-0">
                 {/* TOMBOL DRAFT PENERIMAAN FISIK (SURAT JALAN) */}
                 <button onClick={() => logic.setIsDraftOpen(true)} className="h-11 w-11 bg-zinc-900 border border-zinc-800 hover:border-amber-500 text-zinc-400 hover:text-amber-500 rounded-xl flex items-center justify-center active:scale-90 transition-all shadow-lg relative">
                   <ClipboardText size={20} weight="fill" />
                 </button>
                 
                 {/* TOMBOL MASS INJECTION (INBOUND DOCK) */}
                 <button onClick={() => logic.setIsInboundOpen(true)} className="h-11 px-4 bg-zinc-900 border border-zinc-800 hover:border-amber-500 text-zinc-400 hover:text-amber-500 rounded-xl flex items-center justify-center active:scale-90 transition-all shadow-lg gap-2">
                   <DownloadSimple size={20} weight="bold" />
                   <span className="hidden sm:inline text-[9px] font-black uppercase tracking-widest">Inject</span>
                 </button>
              </div>
           )}
        </div>
      </div>

      {/* 📦 AREA KARTU BARANG (DENGAN KONVERSI PINTAR BAPAK) */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide pb-32" onScroll={handleScroll}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {displayedItems.map(item => {
            
            // 🚀 MESIN KONVERSI SULTAN (Otomatis pecah Dus, Box, Pcs)
            const formatStok = (totalPcs) => {
               if (!totalPcs || totalPcs === 0) return `0 ${item.satuanKecil || 'PCS'}`;
               if (item.tipeUom === '3_LEVEL') {
                  const isiTengahKeKecil = Number(item.konversiTengahKecil) || 1;
                  const isiBesarKeTengah = Number(item.konversiBesarTengah) || 1;
                  const isiBesarKeKecil = isiBesarKeTengah * isiTengahKeKecil; 
                  const dus = Math.floor(totalPcs / isiBesarKeKecil);
                  const sisaDariDus = totalPcs % isiBesarKeKecil;
                  const box = Math.floor(sisaDariDus / isiTengahKeKecil);
                  const pcs = sisaDariDus % isiTengahKeKecil;
                  let str = [];
                  if (dus > 0) str.push(`${dus} ${item.satuanBesar}`);
                  if (box > 0) str.push(`${box} ${item.satuanTengah}`);
                  if (pcs > 0) str.push(`${pcs} ${item.satuanKecil}`);
                  return str.join(' ');
               } else {
                  const konversi = Number(item.konversiBesarKecil || item.konversi) || 1;
                  const dus = Math.floor(totalPcs / konversi);
                  const pcs = totalPcs % konversi;
                  let str = [];
                  if (dus > 0) str.push(`${dus} ${item.satuanBesar || 'DUS'}`);
                  if (pcs > 0) str.push(`${pcs} ${item.satuanKecil || 'PCS'}`);
                  return str.join(' ');
               }
            };

            const totalGudang = Number(item.stokGudang) || 0;
            const totalToko = Number(item.stokToko || item.stokEtalase) || 0;

            return (
            <div key={item.id} className="relative group active:scale-95 transition-all duration-300">
               <div className="h-[17rem] rounded-[2.5rem] border border-zinc-800 bg-gradient-to-b from-zinc-900/60 to-zinc-950 p-2 flex flex-col overflow-hidden shadow-xl hover:border-amber-500/50 backdrop-blur-xl">
                 
                 {/* IMAGE & DELETE SECTION */}
                 <div className="w-full h-28 bg-zinc-950 rounded-[2rem] relative overflow-hidden shrink-0 border border-zinc-800/50 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} loading="lazy" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500" alt={item.nama} />
                    ) : (
                      <Package size={32} weight="duotone" className="text-zinc-700" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent"></div>
                    
                    <span className="absolute top-2 left-2 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-xl text-[6px] font-black text-amber-500 uppercase tracking-widest border border-amber-500/20">{item.sku}</span>
                    
                    {/* 🛡️ IZIN DELETE */}
                    {perms.delete && (
                       <button onClick={(e) => { e.stopPropagation(); if(window.confirm(`HAPUS PERMANEN aset ${item.nama}?`)) logic.handleDeleteItem(item.id); }} className="absolute top-2 right-2 p-2 bg-red-600/90 backdrop-blur-md rounded-xl text-white hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100 z-10 shadow-lg scale-90 hover:scale-100">
                          <Trash size={14} weight="bold"/>
                       </button>
                    )}
                 </div>
                 
                 {/* BODY SECTION */}
                 <div className="px-2 pt-3 pb-1 flex-1 flex flex-col justify-between relative z-10">
                    <div className="flex justify-between items-start gap-2">
                       <h3 className="text-[10px] font-black text-white uppercase leading-tight line-clamp-2 cursor-pointer group-hover:text-amber-500 transition-colors flex-1">
                          {/* 🛡️ IZIN UPDATE (Edit Nama) */}
                          {(perms.update && editingId === item.id) ? ( 
                             <input autoFocus className="w-full bg-zinc-800 text-white outline-none border-b border-amber-500 py-1" value={newName} onChange={e => setNewName(e.target.value)} onBlur={() => { logic.handleUpdateNama(item.id, item.nama, newName); setEditingId(null); }} onKeyDown={e => e.key === 'Enter' && e.target.blur()} /> 
                          ) : (
                             <span onClick={() => perms.update && (setEditingId(item.id), setNewName(item.nama))}>{item.nama}</span>
                          )}
                       </h3>
                       {perms.update && <PencilSimple size={12} className="text-zinc-600 shrink-0 mt-0.5" weight="bold"/>}
                    </div>
                    
                    {/* 🚀 STOCK INDICATORS (KONVERSI PINTAR AKTIF) */}
                    <div className="flex flex-col gap-1.5 mt-auto">
                       <div className="flex justify-between items-center bg-zinc-900/80 p-2.5 rounded-2xl border border-zinc-800/50 shadow-inner">
                          <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Vault</span>
                          <span className={`text-[8px] font-black ${totalGudang === 0 ? 'text-red-500 animate-pulse' : 'text-amber-500'}`}>
                             {formatStok(totalGudang)}
                          </span>
                       </div>
                       <div className="flex justify-between items-center bg-zinc-900/80 p-2.5 rounded-2xl border border-zinc-800/50 shadow-inner">
                          <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Rak Toko</span>
                          <span className={`text-[8px] font-black ${totalToko === 0 ? 'text-zinc-600' : 'text-green-400'}`}>
                             {formatStok(totalToko)}
                          </span>
                       </div>
                    </div>
                 </div>
               </div>
            </div>
          )})}
        </div>
      </div>

      {/* 🛡️ IZIN CREATE: FLOATING ACTION BUTTON */}
      {perms.create && (
         <button onClick={() => logic.setIsModalOpen(true)} className="fixed bottom-10 right-6 w-14 h-14 bg-amber-500 text-black rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.4)] z-40 active:scale-90 transition-transform border-4 border-zinc-950">
            <Plus size={24} weight="bold" />
         </button>
      )}

      {/* MODALS SULTAN */}
      {logic.isModalOpen && <SkuRegistry metadata={logic.metadata} onClose={() => logic.setIsModalOpen(false)} />}
      {logic.isInboundOpen && <InboundDock barangList={logic.items} onClose={() => logic.setIsInboundOpen(false)} userRole={userRole} />}
      {logic.isDraftOpen && <DraftPenerimaan barangList={logic.items} onClose={() => logic.setIsDraftOpen(false)} userRole={userRole} />}
    </div>
  );
};

export default Gudang;
