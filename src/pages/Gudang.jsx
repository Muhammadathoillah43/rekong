import React, { useState } from 'react';
import { useGudang } from '../hooks/useGudang';
import SkuRegistry from '../components/SkuRegistry';
import InboundDock from '../components/InboundDock';
import DraftPenerimaan from '../components/DraftPenerimaan';
import { Trash, PencilSimple } from 'phosphor-react';

const Gudang = () => {
  const logic = useGudang();
  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');
  const [visibleCount, setVisibleCount] = useState(15);

  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 100) {
      if (visibleCount < logic.items.length) setVisibleCount(prev => prev + 10); 
    }
  };

  const displayedItems = logic.items.slice(0, visibleCount);

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950 relative">
      
      {/*  STICKY HEADER GLASSMORPHISM */}
      <div className="shrink-0 sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-900 px-4 py-4 sm:px-6 flex flex-col gap-4 shadow-sm">
        <div className="flex items-center justify-between">
           <div>
              <h1 className="text-xl font-black text-amber-500 uppercase tracking-widest leading-none">Central Vault</h1>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Gudang Penyimpanan Master</p>
           </div>
           
           {/* Mini Audit Stats */}
           <div className="flex items-center bg-zinc-900/80 rounded-2xl border border-zinc-800/80 p-1.5 shadow-inner">
              <div className="px-3 border-r border-zinc-800 text-center">
                 <span className="text-[6px] font-black text-green-500 uppercase block tracking-widest">Good</span>
                 <span className="text-[11px] font-black text-white leading-none">{logic.auditStats.good}</span>
              </div>
              <div className="px-3 border-r border-zinc-800 text-center">
                 <span className="text-[6px] font-black text-red-500 uppercase block tracking-widest">Bad</span>
                 <span className="text-[11px] font-black text-white leading-none">{logic.auditStats.bad}</span>
              </div>
              <div className="px-3 text-center">
                 <span className="text-[6px] font-black text-amber-500 uppercase block tracking-widest">Exp</span>
                 <span className="text-[11px] font-black text-white leading-none">{logic.auditStats.expired}</span>
              </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
           <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input 
                type="text" placeholder="CARI NAMA ASSET ATAU SKU..." 
                value={logic.searchTerm} onChange={(e) => { logic.setSearchTerm(e.target.value); setVisibleCount(15); }} 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-3.5 pl-12 pr-4 text-white text-[10px] font-black uppercase tracking-widest outline-none focus:border-amber-500 shadow-inner placeholder:text-zinc-600" 
              />
           </div>
           
           <div className="flex gap-2 shrink-0">
              {logic.canUseDraft && (
                 <button onClick={() => logic.setIsDraftOpen(true)} className="h-11 w-11 bg-zinc-900 border border-zinc-800 hover:border-amber-500 hover:text-amber-500 rounded-2xl flex items-center justify-center text-zinc-400 active:scale-90 transition-all shadow-lg">
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                 </button>
              )}
              {logic.canUseInbound && (
                 <button onClick={() => logic.setIsInboundOpen(true)} className="h-11 px-4 bg-zinc-900 border border-zinc-800 hover:border-amber-500 hover:text-amber-500 rounded-2xl flex items-center justify-center text-zinc-400 active:scale-90 transition-all shadow-lg gap-2">
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 8l-9-4-9 4m18 0l-9 4m9-4v8l-9 4m-9-12l9 4m-9-4v8l9 4m0-8v8"/></svg>
                   <span className="hidden sm:inline text-[9px] font-black uppercase tracking-widest">Inject</span>
                 </button>
              )}
           </div>
        </div>
      </div>

      {/*  AREA KARTU BARANG (GLASSMORPHISM EDITION) */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 scrollbar-hide pb-24" onScroll={handleScroll}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {logic.loading ? (
            <div className="col-span-full py-20 flex flex-col items-center justify-center opacity-30">
               <div className="w-10 h-10 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4"></div>
               <span className="text-[10px] font-black uppercase tracking-[0.4em]">Membuka Vault...</span>
            </div>
          ) : displayedItems.map(item => {
            
            // Format Stok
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
               <div className="h-64 rounded-[2.5rem] border border-zinc-800 bg-gradient-to-b from-zinc-900/60 to-zinc-950 p-2 flex flex-col overflow-hidden shadow-2xl hover:border-amber-500/50 backdrop-blur-xl">
                 
                 {/* IMAGE SECTION */}
                 <div className="w-full h-28 bg-zinc-950 rounded-[2rem] relative overflow-hidden shrink-0 border border-zinc-800/50 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} loading="lazy" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500" alt={item.nama} />
                    ) : (
                      <span className="text-3xl font-black text-zinc-800 uppercase">{item.kategori ? item.kategori.charAt(0) : 'A'}</span>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent"></div>
                    
                    {/* SKU BADGE */}
                    <span className="absolute top-2 left-2 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-xl text-[6px] font-black text-amber-500 uppercase tracking-widest border border-amber-500/20">{item.sku}</span>
                    
                    {/* DELETE BUTTON (OWNER) */}
                    {logic.userRole === 'OWNER' && (
                       <button onClick={(e) => { e.stopPropagation(); if(window.confirm(` HAPUS PERMANEN aset ${item.nama}?`)) logic.handleDeleteItem(item.id); }} className="absolute top-2 right-2 p-2 bg-red-600/90 backdrop-blur-md rounded-xl text-white hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100 z-10 shadow-lg scale-90 hover:scale-100">
                          <Trash size={14} weight="bold"/>
                       </button>
                    )}
                 </div>
                 
                 {/* BODY SECTION */}
                 <div className="px-2 pt-3 pb-1 flex-1 flex flex-col justify-between relative z-10">
                    <div className="flex justify-between items-start gap-2">
                       <h3 onClick={() => (logic.userRole === 'OWNER' || logic.userRole === 'ADMIN_GUDANG') && (setEditingId(item.id), setNewName(item.nama))} className="text-[10px] font-black text-white uppercase leading-tight line-clamp-2 hover:text-amber-400 cursor-pointer group-hover:text-amber-500 transition-colors flex-1">
                          {editingId === item.id ? ( <input autoFocus className="w-full bg-zinc-800 text-white outline-none border border-amber-500 px-2 py-1 rounded" value={newName} onChange={e => setNewName(e.target.value)} onBlur={() => { logic.handleUpdateNama(item.id, item.nama, newName); setEditingId(null); }} onKeyDown={e => e.key === 'Enter' && e.target.blur()} /> ) : item.nama}
                       </h3>
                       <PencilSimple size={12} className="text-zinc-600 shrink-0 mt-0.5" weight="bold"/>
                    </div>
                    
                    {/* STOCK INDICATORS */}
                    <div className="flex flex-col gap-1.5 mt-auto">
                       <div className="flex justify-between items-center bg-zinc-900/80 p-2.5 rounded-2xl border border-zinc-800/50 shadow-inner">
                          <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Gudang Utama</span>
                          <span className={`text-[8px] font-black ${totalGudang === 0 ? 'text-red-500 animate-pulse' : 'text-amber-500'}`}>{formatStok(totalGudang)}</span>
                       </div>
                       <div className="flex justify-between items-center bg-zinc-900/80 p-2.5 rounded-2xl border border-zinc-800/50 shadow-inner">
                          <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Etalase Toko</span>
                          <span className={`text-[8px] font-black ${totalToko === 0 ? 'text-zinc-600' : 'text-green-400'}`}>{formatStok(totalToko)}</span>
                       </div>
                    </div>
                 </div>
               </div>
            </div>
          )})}
        </div>
      </div>

      {/*  FLOATING ACTION BUTTON (FAB) KHUSUS LAYAR HP */}
      <button onClick={() => logic.setIsModalOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 bg-amber-500 text-black rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.4)] z-40 active:scale-90 transition-transform md:hidden">
         <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
      </button>

      {/* TOMBOL DESKTOP */}
      <div className="hidden md:flex fixed bottom-6 right-8 z-40">
         <button onClick={() => logic.setIsModalOpen(true)} className="bg-amber-500 text-black px-6 py-4 rounded-full font-black uppercase text-xs tracking-widest flex items-center gap-2 shadow-[0_10px_30px_rgba(245,158,11,0.4)] hover:scale-105 transition-all">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg> Pendaftaran Asset Baru
         </button>
      </div>

      {/* MODALS */}
      {logic.isModalOpen && <SkuRegistry metadata={logic.metadata} onClose={() => logic.setIsModalOpen(false)} />}
      {logic.isInboundOpen && <InboundDock barangList={logic.items} onClose={() => logic.setIsInboundOpen(false)} />}
      {logic.isDraftOpen && <DraftPenerimaan barangList={logic.items} onClose={() => logic.setIsDraftOpen(false)} />}
    </div>
  );
};
export default Gudang;
