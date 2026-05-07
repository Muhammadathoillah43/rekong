import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Tag, Gift } from 'phosphor-react';

const PromoFormSheet = ({ logic }) => {
  const [form, setForm] = useState({
    id: '', namaPromo: '', tipePromo: 'DISC_PERCENT', targetBarangId: 'ALL', targetBarangNama: 'SEMUA BARANG',
    syaratQty: 1, rewardValue: 0, status: 'AKTIF'
  });

  useEffect(() => {
    if (logic.selectedPromo) setForm(logic.selectedPromo);
  }, [logic.selectedPromo]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-300">
        
        <div className="w-12 h-1 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>
        
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-white font-black text-sm uppercase flex items-center gap-2">
               {form.id ? 'Update Rules' : 'Kampanye Baru'}
            </h2>
            <p className="text-[8px] text-rose-500 font-bold uppercase tracking-[0.3em] mt-1.5">Configure Automation</p>
          </div>
          <button onClick={()=>{logic.setIsFormOpen(false); logic.setSelectedPromo(null)}} className="bg-zinc-900 text-zinc-600 rounded-full p-2"><X size={18} /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); logic.savePromo(form); }} className="space-y-5">
           <div className="space-y-1.5">
              <label className="text-[8px] text-zinc-500 font-black uppercase px-2">Nama Kampanye</label>
              <input required type="text" placeholder="MISAL: DISKON RAMADAN" value={form.namaPromo} onChange={e=>setForm({...form, namaPromo: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-white font-black outline-none focus:border-rose-500 text-xs uppercase" />
           </div>

           <div className="space-y-1.5">
              <label className="text-[8px] text-zinc-500 font-black uppercase px-2">Berlaku Untuk</label>
              <select 
                 value={form.targetBarangId} 
                 onChange={e => {
                    const sel = e.target;
                    setForm({...form, targetBarangId: sel.value, targetBarangNama: sel.options[sel.selectedIndex].text});
                 }} 
                 className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-amber-500 font-black outline-none text-xs"
              >
                 <option value="ALL">🌟 SELURUH ASET TERDAFTAR</option>
                 {logic.barangList.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
              </select>
           </div>

           <div className="grid grid-cols-2 gap-3">
              <div onClick={()=>setForm({...form, tipePromo: 'DISC_PERCENT'})} className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col items-center gap-2 ${form.tipePromo === 'DISC_PERCENT' ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-zinc-900 border-zinc-800 text-zinc-600'}`}>
                 <Tag weight="fill" size={24}/>
                 <span className="text-[7px] font-black uppercase">Diskon (%)</span>
              </div>
              <div onClick={()=>setForm({...form, tipePromo: 'BUY_X_GET_Y'})} className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col items-center gap-2 ${form.tipePromo === 'BUY_X_GET_Y' ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-zinc-900 border-zinc-800 text-zinc-600'}`}>
                 <Gift weight="fill" size={24}/>
                 <span className="text-[7px] font-black uppercase">Beli X Gratis Y</span>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 shadow-inner space-y-1">
                 <label className="text-[7px] text-zinc-600 font-black uppercase block text-center">Min. Beli</label>
                 <input required type="number" min="1" value={form.syaratQty} onChange={e=>setForm({...form, syaratQty: Number(e.target.value)})} className="w-full bg-transparent text-white text-xl font-black outline-none text-center" />
              </div>
              <div className={`p-4 rounded-2xl border shadow-inner space-y-1 ${form.tipePromo === 'BUY_X_GET_Y' ? 'bg-blue-900/10 border-blue-800/30' : 'bg-amber-900/10 border-amber-800/30'}`}>
                 <label className="text-[7px] text-zinc-600 font-black uppercase block text-center">
                    {form.tipePromo === 'BUY_X_GET_Y' ? 'Dapat Gratis' : 'Potongan (%)'}
                 </label>
                 <input required type="number" min="1" value={form.rewardValue} onChange={e=>setForm({...form, rewardValue: Number(e.target.value)})} className={`w-full bg-transparent text-xl font-black outline-none text-center ${form.tipePromo === 'BUY_X_GET_Y' ? 'text-blue-400' : 'text-amber-500'}`} />
              </div>
           </div>

           <button disabled={logic.isProcessing} type="submit" className="w-full bg-rose-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3 mt-4">
              <CheckCircle weight="bold" size={20}/> {logic.isProcessing ? 'SAVING RULES...' : 'AKTIFKAN KAMPANYE'}
           </button>
        </form>
      </div>
    </div>
  );
};

export default PromoFormSheet;
