import React, { useState, useEffect } from 'react';
import { X, UserPlus, FloppyDisk } from 'phosphor-react';

const CustomerForm = ({ onClose, onSave, initialData }) => {
  const [form, setForm] = useState({ 
     nama: '', telepon: '', alamat: '', 
     level: 'REGULAR', limitPiutang: 0 
  });

  useEffect(() => {
     if (initialData) setForm(initialData);
  }, [initialData]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-300">
        <div className="w-12 h-1 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-white font-black text-sm uppercase flex items-center gap-2">
             {initialData ? <FloppyDisk className="text-amber-500" weight="fill"/> : <UserPlus className="text-amber-500" weight="fill"/>}
             {initialData ? 'Update Profil' : 'Member Baru'}
          </h2>
          <button onClick={onClose} className="text-zinc-600 bg-zinc-900 rounded-full p-2"><X size={18} /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-5">
          <div className="space-y-1.5">
             <label className="text-[8px] text-zinc-500 font-black uppercase px-2">Nama Member</label>
             <input type="text" placeholder="Ketik Nama..." value={form.nama} required className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-white focus:border-amber-500 outline-none uppercase font-bold text-xs" onChange={(e) => setForm({...form, nama: e.target.value})} />
          </div>
          <div className="space-y-1.5">
             <label className="text-[8px] text-zinc-500 font-black uppercase px-2">WhatsApp</label>
             <input type="tel" placeholder="0812xxxx" value={form.telepon} className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-white focus:border-amber-500 outline-none font-bold text-xs" onChange={(e) => setForm({...form, telepon: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1.5">
                <label className="text-[8px] font-black text-zinc-500 uppercase px-2">Loyalty Level</label>
                <select value={form.level} onChange={(e) => setForm({...form, level: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 text-amber-500 font-black p-4 rounded-2xl outline-none focus:border-amber-500 text-[10px] appearance-none">
                   <option value="REGULAR">REGULAR</option>
                   <option value="SILVER">SILVER</option>
                   <option value="GOLD">GOLD</option>
                   <option value="PLATINUM">PLATINUM</option>
                </select>
             </div>
             <div className="space-y-1.5">
                <label className="text-[8px] font-black text-zinc-500 uppercase px-2">Limit Bon (Rp)</label>
                <input type="number" placeholder="0" value={form.limitPiutang} onChange={(e) => setForm({...form, limitPiutang: Number(e.target.value)})} className="w-full bg-zinc-900 border border-zinc-800 text-white font-black p-4 rounded-2xl outline-none focus:border-amber-500 text-xs" />
             </div>
          </div>
          <button type="submit" className="w-full bg-amber-500 text-black py-4 mt-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95 transition-all">Sinkronisasi Member</button>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;
