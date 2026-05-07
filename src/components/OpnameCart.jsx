import React from 'react';
import { Trash, CheckCircle, WarningCircle, Calculator } from 'phosphor-react';

const OpnameCart = ({ logic, perms }) => {
  const parseNumber = (val) => val.replace(/\D/g, '');

  if (logic.activeTab !== 'CART' && window.innerWidth < 768) return null;

  return (
    <div className="flex-1 flex flex-col bg-zinc-900/10">
      <div className="p-4 border-b border-zinc-800 bg-zinc-950">
         <label className="text-[7px] text-zinc-500 uppercase font-black px-2 mb-1.5 block tracking-widest">Penanggung Jawab / Auditor</label>
         <input type="text" placeholder="Ketik Nama..." value={logic.auditorName} onChange={e => logic.setAuditorName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-amber-500 text-[10px] font-black uppercase outline-none focus:border-amber-500" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
         {logic.cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-20">
               <WarningCircle size={64} weight="thin" className="mb-4" />
               <p className="text-[10px] font-black uppercase tracking-[0.4em]">Audit List Kosong</p>
            </div>
         ) : logic.cart.map(item => {
            // 🚀 LOGIKA KALKULATOR MULTI-UNIT
            const konversi = Number(item.konversiBesarKecil || item.konversi) || 1;
            const hasGrosir = item.satuanBesar && konversi > 1;
            
            // Variabel bantu untuk tampilan
            const varQty = item.stokFisik !== '' ? (Number(item.stokFisik) - item.stokSistem) : 0;

            const handleUnitChange = (type, value) => {
               const cleanVal = Number(parseNumber(value)) || 0;
               let currentDus = Math.floor((Number(item.stokFisik) || 0) / konversi);
               let currentPcs = (Number(item.stokFisik) || 0) % konversi;

               if (type === 'DUS') currentDus = cleanVal;
               if (type === 'PCS') currentPcs = cleanVal;

               const totalPcs = (currentDus * konversi) + currentPcs;
               
               logic.setCart(logic.cart.map(x => 
                  x.id === item.id ? { ...x, stokFisik: totalPcs } : x
               ));
            };

            return (
               <div key={item.id} className="bg-zinc-950 border border-zinc-800 p-5 rounded-[2.5rem] space-y-4 shadow-xl">
                  <div className="flex justify-between items-start">
                     <div className="flex-1 pr-4">
                        <h4 className="text-[10px] font-black text-white uppercase leading-tight">{item.nama}</h4>
                        <div className="flex gap-2 mt-1">
                           <span className="text-[6px] px-2 py-0.5 rounded-full font-black uppercase bg-zinc-900 text-zinc-500 border border-zinc-800">SKU: {item.sku}</span>
                           <span className={`text-[6px] px-2 py-0.5 rounded-full font-black uppercase ${logic.locationMode === 'GUDANG' ? 'bg-amber-900/20 text-amber-500' : 'bg-green-900/20 text-green-500'}`}>{logic.locationMode}</span>
                        </div>
                     </div>
                     <button onClick={() => logic.setCart(logic.cart.filter(x=>x.id!==item.id))} className="text-zinc-800 hover:text-red-500 transition-colors"><Trash size={18}/></button>
                  </div>

                  {/* 📊 SEKSI INPUT FISIK (SMART MODE) */}
                  <div className="grid grid-cols-1 gap-3">
                     <div className="flex items-center gap-2 mb-1">
                        <Calculator size={12} className="text-amber-500" weight="fill"/>
                        <span className="text-[7px] font-black text-zinc-500 uppercase tracking-widest">Input Hasil Temuan Fisik</span>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-3">
                        {/* INPUT DUS (Jika ada) */}
                        {hasGrosir ? (
                           <div className="space-y-1">
                              <label className="text-[6px] font-black text-zinc-600 uppercase ml-2 italic">{item.satuanBesar}</label>
                              <input 
                                 type="text" inputMode="numeric" placeholder="0"
                                 value={Math.floor((Number(item.stokFisik) || 0) / konversi) || ''}
                                 onChange={e => handleUnitChange('DUS', e.target.value)}
                                 className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-blue-400 text-center text-sm font-black outline-none focus:border-blue-500 shadow-inner" 
                              />
                           </div>
                        ) : (
                           <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-xl flex items-center justify-center opacity-30">
                              <span className="text-[8px] font-black text-zinc-700 uppercase italic">No {item.satuanBesar || 'Unit'}</span>
                           </div>
                        )}

                        {/* INPUT PCS */}
                        <div className="space-y-1">
                           <label className="text-[6px] font-black text-zinc-600 uppercase ml-2 italic">{item.satuanKecil || 'PCS'}</label>
                           <input 
                              type="text" inputMode="numeric" placeholder="0"
                              value={(item.stokFisik !== '' ? (Number(item.stokFisik) % konversi) : '')}
                              onChange={e => handleUnitChange('PCS', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-amber-500 text-center text-sm font-black outline-none focus:border-amber-500 shadow-inner" 
                           />
                        </div>
                     </div>

                     {/* RINCIAN TOTAL OTOMATIS */}
                     <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800 flex justify-between items-center shadow-inner">
                        <div className="flex flex-col">
                           <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Total Fisik (Sesuai Sistem)</span>
                           <span className="text-[10px] font-black text-white italic">
                              {item.stokFisik || 0} {item.satuanKecil || 'PCS'}
                           </span>
                        </div>
                        <div className="text-right">
                           <span className="text-[6px] text-zinc-500 font-black uppercase tracking-widest">Stok Komputer</span>
                           <div className="flex items-center justify-end gap-1.5">
                              {item.stokFisik === '' ? (
                                 <span className="text-[9px] font-black text-zinc-700 italic">BLIND COUNT</span>
                              ) : (
                                 <span className="text-sm font-black text-blue-500">{item.stokSistem}</span>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* VARIANCE & REASON CODES */}
                  {item.stokFisik !== '' && (
                     <div className={`p-4 rounded-2xl border animate-in fade-in slide-in-from-top-2 ${varQty < 0 ? 'bg-red-950/20 border-red-900/50' : varQty > 0 ? 'bg-emerald-950/20 border-emerald-900/50' : 'bg-zinc-900/50 border-zinc-800'}`}>
                        <div className="flex justify-between items-center">
                           <span className="text-[7px] font-black uppercase tracking-widest text-zinc-500">Selisih Real-time</span>
                           <span className={`text-xs font-black ${varQty < 0 ? 'text-red-500' : varQty > 0 ? 'text-emerald-500' : 'text-zinc-500'}`}>
                              {varQty > 0 ? `+${varQty}` : varQty} {item.satuanKecil}
                           </span>
                        </div>

                        {varQty !== 0 && (
                           <div className="mt-3 pt-3 border-t border-zinc-800/50">
                              <label className="text-[6px] uppercase font-black mb-1.5 block text-zinc-500 tracking-widest">Wajib Isi Alasan Selisih</label>
                              <select value={item.reason} onChange={e=>logic.setCart(logic.cart.map(x=>x.id===item.id?{...x, reason: e.target.value}:x))} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-[8px] text-white font-black uppercase outline-none focus:border-red-500">
                                 <option value="">-- PILIH REASON CODE --</option>
                                 {varQty < 0 ? (
                                    <>
                                       <option value="SHRINKAGE (Hilang)">SHRINKAGE (HILANG/SUSUT)</option>
                                       <option value="DAMAGED (Rusak)">DAMAGED (RUSAK/CACAT)</option>
                                       <option value="EXPIRED (Kedaluwarsa)">EXPIRED (KEDALUWARSA)</option>
                                    </>
                                 ) : (
                                    <>
                                       <option value="FOUND (Ditemukan Fisik)">FOUND (DITEMUKAN FISIK)</option>
                                       <option value="SURPLUS (Salah Catat)">SURPLUS (KELEBIHAN DATA)</option>
                                    </>
                                 )}
                              </select>
                           </div>
                        )}
                     </div>
                  )}
               </div>
            );
         })}
      </div>

      <div className="p-6 bg-zinc-950 border-t border-zinc-900 sticky bottom-0 z-20">
         <button onClick={logic.handleExecute} disabled={logic.isProcessing || !perms.update} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-amber-500/10 active:scale-95 disabled:opacity-20 transition-all flex items-center justify-center gap-3">
            <CheckCircle size={20} weight="bold"/> {logic.isProcessing ? 'SINKRONISASI DATA...' : 'FINALISASI AUDIT'}
         </button>
      </div>
    </div>
  );
};

export default OpnameCart;
