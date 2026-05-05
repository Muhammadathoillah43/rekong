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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.namaPromo) return;
    logic.savePromo(form);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300 p-2">
      <div className="w-full max-w-md bg-zinc-950 border-t-2 border-x-2 sm:border-2 border-rose-500/50 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-[0_-20px_50px_rgba(244,63,94,0.15)] animate-in slide-in-from-bottom-full duration-300 relative pb-safe overflow-y-auto max-h-[90vh] scrollbar-hide">
        
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-white font-black text-base uppercase leading-tight">{form.id ? 'Edit Kampanye' : 'Kampanye Baru'}</h2>
            <p className="text-[9px] text-rose-500 font-bold uppercase tracking-widest mt-1">Promo Engine Settings</p>
          </div>
          <button onClick={()=>{logic.setIsFormOpen(false); logic.setSelectedPromo(null)}} className="bg-zinc-900 text-zinc-500 hover:text-white p-2 rounded-full border border-zinc-800"><X size={18} weight="bold" /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
           {/* Nama Promo */}
           <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800 focus-within:border-rose-500 transition-colors">
              <label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">Nama Judul Promo</label>
              <input required type="text" placeholder="MISAL: JUMAT BERKAH" value={form.namaPromo} onChange={e=>setForm({...form, namaPromo: e.target.value})} className="w-full bg-transparent text-white font-black outline-none text-sm uppercase" />
           </div>

           {/* Target Barang */}
           <div className="bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800 focus-within:border-rose-500 transition-colors">
              <label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">Berlaku Untuk Barang</label>
              <select 
                 value={form.targetBarangId} 
                 onChange={e => {
                    const sel = e.target;
                    setForm({...form, targetBarangId: sel.value, targetBarangNama: sel.options[sel.selectedIndex].text});
                 }} 
                 className="w-full bg-transparent text-amber-500 font-black outline-none text-xs uppercase"
              >
                 <option value="ALL">🌟 BERLAKU UNTUK SEMUA BARANG</option>
                 {logic.barangList.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
              </select>
           </div>

           {/* Tipe Promo */}
           <div className="grid grid-cols-2 gap-2 pt-2">
              <div onClick={()=>setForm({...form, tipePromo: 'DISC_PERCENT'})} className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${form.tipePromo === 'DISC_PERCENT' ? 'bg-amber-500/20 border-amber-500 text-amber-500 shadow-inner' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-amber-500/50'}`}>
                 <Tag weight="fill" size={24}/>
                 <span className="text-[8px] font-black uppercase tracking-widest text-center">Diskon Harga (%)</span>
              </div>
              <div onClick={()=>setForm({...form, tipePromo: 'BUY_X_GET_Y'})} className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${form.tipePromo === 'BUY_X_GET_Y' ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-inner' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-blue-500/50'}`}>
                 <Gift weight="fill" size={24}/>
                 <span className="text-[8px] font-black uppercase tracking-widest text-center">Beli X Gratis Y</span>
              </div>
           </div>

           {/* Dynamic Rules Input */}
           <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-zinc-900/80 p-3 rounded-2xl border border-zinc-700 shadow-inner">
                 <label className="text-[7px] text-zinc-400 uppercase font-black tracking-widest block mb-1">Syarat Minimal Beli (Pcs)</label>
                 <input required type="number" min="1" value={form.syaratQty} onChange={e=>setForm({...form, syaratQty: Number(e.target.value)})} className="w-full bg-transparent text-white text-xl font-black outline-none text-center" />
              </div>
              <div className={`p-3 rounded-2xl border shadow-inner ${form.tipePromo === 'BUY_X_GET_Y' ? 'bg-blue-950/30 border-blue-900/50' : 'bg-amber-950/30 border-amber-900/50'}`}>
                 <label className="text-[7px] text-zinc-400 uppercase font-black tracking-widest block mb-1">
                    {form.tipePromo === 'BUY_X_GET_Y' ? 'Dapat Gratis (Pcs)' : 'Potongan Diskon (%)'}
                 </label>
                 <div className="flex items-center justify-center">
                    <input required type="number" min="1" max={form.tipePromo === 'DISC_PERCENT' ? "100" : ""} value={form.rewardValue} onChange={e=>setForm({...form, rewardValue: Number(e.target.value)})} className={`w-full bg-transparent text-xl font-black outline-none text-center ${form.tipePromo === 'BUY_X_GET_Y' ? 'text-blue-400' : 'text-amber-500'}`} />
                 </div>
              </div>
           </div>

           <div className="pt-4">
              <button disabled={logic.isProcessing} type="submit" className="w-full bg-rose-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-rose-600/30 active:scale-95 transition-transform flex items-center justify-center gap-2">
                 <CheckCircle weight="bold" size={20}/> {logic.isProcessing ? 'SAVING RULES...' : 'AKTIFKAN PROMO SEKARANG'}
              </button>
           </div>
        </form>
      </div>
    </div>
  );
};

export default PromoFormSheet;
