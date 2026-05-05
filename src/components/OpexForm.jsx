import React, { useState } from 'react';
import { PaperPlaneRight } from 'phosphor-react';
const OpexForm = ({ onSubmit, isProcessing }) => {
  const [form, setForm] = useState({ nominal: '', keperluan: '', kategori: 'BENSIN' });
  const handleSend = async (e) => {
    e.preventDefault();
    if(!form.nominal || !form.keperluan) return alert("Lengkapi data!");
    const success = await onSubmit(form.nominal, form.keperluan, form.kategori);
    if(success) setForm({ nominal: '', keperluan: '', kategori: 'BENSIN' });
  };
  return (
    <div className="bg-zinc-950/50 border border-zinc-900 p-6 rounded-[2rem] space-y-6">
      <div className="flex items-center gap-3 text-gold-500 font-black"><PaperPlaneRight size={20} weight="bold" /><h2 className="uppercase tracking-widest text-[10px]">Request Fund</h2></div>
      <div className="space-y-4">
        <select value={form.kategori} onChange={e => setForm({...form, kategori: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 px-3 text-white text-[10px] font-black uppercase outline-none focus:border-gold-500"><option>BENSIN</option><option>ATK</option><option>MAKAN</option><option>LAIN-LAIN</option></select>
        <input type="text" value={form.nominal} onChange={e => setForm({...form, nominal: e.target.value.replace(/\D/g, '')})} className="w-full bg-transparent border-b border-zinc-800 py-2 px-1 text-white outline-none focus:border-gold-500 text-lg font-black" placeholder="Nominal (Rp)" />
        <textarea value={form.keperluan} onChange={e => setForm({...form, keperluan: e.target.value})} className="w-full bg-zinc-900/30 border border-zinc-800 rounded-xl py-3 px-3 text-white text-xs outline-none focus:border-gold-500 h-24" placeholder="Keperluan..." />
        <button onClick={handleSend} disabled={isProcessing} className="w-full bg-gold-500 text-black font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest active:scale-95 transition-all">{isProcessing ? 'SENDING...' : 'Submit Request'}</button>
      </div>
    </div>
  );
};
export default OpexForm;
