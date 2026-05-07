import React, { useState } from 'react';
import { usePricing } from '../hooks/usePricing';
import { Tag, Storefront, Buildings, Info, MagnifyingGlass, Coins } from 'phosphor-react';

const Pricing = () => {
  const { barangList, search, setSearch, updatePriceStrategy } = usePricing();
  const filtered = barangList.filter(b => 
    (b.nama||'').toUpperCase().includes(search.toUpperCase()) || (b.sku||'').includes(search)
  );

  return (
    <div className="w-full">
      {/* 🔍 SEARCH BAR (Diletakkan di bagian atas konten) */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-10">
         <div className="relative">
            <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input 
               type="text" placeholder="CARI NAMA ATAU SKU..." 
               value={search} onChange={e => setSearch(e.target.value)}
               className="w-full bg-zinc-900 border border-zinc-800 py-3 pl-11 pr-4 rounded-xl text-white outline-none focus:border-amber-500 text-[10px] font-black uppercase shadow-inner"
            />
         </div>
      </div>

      {/* LIST KARTU BARANG */}
      <div className="p-4 space-y-4">
         {filtered.map(b => (
            <PriceCard key={b.id} item={b} onSave={updatePriceStrategy} />
         ))}
      </div>
    </div>
  );
};

const PriceCard = ({ item, onSave }) => {
   // Logic Multiplier (Tetap sama)
   let multiplier = 1;
   if (item.tipeUom === '3_LEVEL') {
     multiplier = (Number(item.konversiBesarTengah) || 1) * (Number(item.konversiTengahKecil) || 1);
   } else {
     multiplier = Number(item.konversiBesarKecil || item.konversi) || 1;
   }
   const hppPcs = Number(item.lastHpp) || 0;
   const hppDus = hppPcs * multiplier;

   const [vals, setVals] = useState({
      hargaJual: item.hargaJual || 0,
      hargaJualGrosirStandar: item.hargaJualGrosirStandar || 0,
      hargaJualGrosirSultan: item.hargaJualGrosir || 0,
      minQtyGrosir: item.minQtyGrosir || 0
   });

   return (
      <div className="bg-zinc-900/40 border border-zinc-800/60 p-5 rounded-[2.5rem] space-y-5 shadow-xl">
         <div className="flex justify-between items-center border-b border-zinc-800/50 pb-3">
            <div className="truncate pr-2">
               <h3 className="text-white font-black uppercase text-[11px] truncate">{item.nama}</h3>
               <span className="text-[7px] text-zinc-600 font-bold tracking-widest uppercase">{item.sku}</span>
            </div>
            <button onClick={() => onSave(item.id, vals)} className="shrink-0 bg-amber-500 text-black px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 shadow-lg shadow-amber-500/20">SAVE</button>
         </div>

         {/* 🪙 SECTION MODAL */}
         <div className="bg-black/40 p-4 rounded-3xl grid grid-cols-2 gap-4 border border-zinc-900 shadow-inner">
            <div className="flex flex-col border-r border-zinc-800/50 pr-2">
               <span className="text-[6px] font-black text-zinc-500 uppercase flex items-center gap-1 mb-1"><Coins size={10} className="text-amber-500"/> Modal / {item.satuanKecil || 'PCS'}</span>
               <span className="text-xs font-black text-zinc-400">Rp {hppPcs.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex flex-col pl-2">
               <span className="text-[6px] font-black text-zinc-500 uppercase flex items-center gap-1 mb-1"><Coins size={10} className="text-amber-500"/> Modal / {item.satuanBesar || 'DUS'}</span>
               <span className="text-xs font-black text-zinc-400">Rp {hppDus.toLocaleString('id-ID')}</span>
            </div>
         </div>

         {/* INPUTS */}
         <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
               <label className="text-[7px] font-black text-zinc-500 uppercase flex items-center gap-1"><Storefront size={10}/> Ecer ({item.satuanKecil})</label>
               <input type="number" value={vals.hargaJual} onChange={e => setVals({...vals, hargaJual: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white font-black text-xs outline-none focus:border-amber-500 focus:scroll-mt-40" />
            </div>
            <div className="space-y-1.5">
               <label className="text-[7px] font-black text-zinc-500 uppercase flex items-center gap-1"><Buildings size={10}/> Dus Normal</label>
               <input type="number" value={vals.hargaJualGrosirStandar} onChange={e => setVals({...vals, hargaJualGrosirStandar: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-blue-400 font-black text-xs outline-none focus:border-blue-500 focus:scroll-mt-40" />
            </div>
            <div className="space-y-1.5">
               <label className="text-[7px] font-black text-green-500 uppercase flex items-center gap-1"><Tag size={10} weight="fill"/> Harga Sultan</label>
               <input type="number" value={vals.hargaJualGrosirSultan} onChange={e => setVals({...vals, hargaJualGrosirSultan: e.target.value})} className="w-full bg-zinc-950 border border-green-900/50 p-3 rounded-xl text-green-400 font-black text-xs outline-none focus:border-green-500 focus:scroll-mt-40" />
            </div>
            <div className="space-y-1.5">
               <label className="text-[7px] font-black text-zinc-500 uppercase flex items-center gap-1"><Info size={10}/> Min Sultan</label>
               <input type="number" value={vals.minQtyGrosir} onChange={e => setVals({...vals, minQtyGrosir: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white font-black text-xs outline-none focus:border-amber-500 focus:scroll-mt-40" />
            </div>
         </div>
      </div>
   );
};

export default Pricing;
