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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      
      {/* 🚀 WADAH BOTTOM SHEET KHUSUS HP */}
      <div className="w-full max-w-md bg-zinc-950 border-t border-zinc-800 sm:border rounded-t-3xl sm:rounded-3xl p-6 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom-full duration-300">
        
        {/* Handle Bar UI (Garis abu-abu di atas modal ala iOS) */}
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-white font-black text-lg tracking-tighter uppercase flex items-center gap-2">
             {initialData ? <FloppyDisk className="text-amber-500" weight="fill"/> : <UserPlus className="text-amber-500" weight="fill"/>}
             {initialData ? 'Edit Profil' : 'Daftar Baru'}
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white bg-zinc-900 rounded-full p-1.5"><X size={20} weight="bold" /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 pb-safe">
          <div className="space-y-1">
             <label className="text-[8px] text-zinc-500 font-black uppercase tracking-widest px-2">Nama Lengkap</label>
             <input type="text" placeholder="Ketik Nama..." value={form.nama} required className="w-full bg-zinc-900 border border-zinc-800 p-3.5 rounded-2xl text-white focus:border-amber-500 outline-none uppercase font-bold text-xs" onChange={(e) => setForm({...form, nama: e.target.value})} />
          </div>

          <div className="space-y-1">
             <label className="text-[8px] text-zinc-500 font-black uppercase tracking-widest px-2">WhatsApp / HP</label>
             <input type="tel" inputMode="numeric" placeholder="0812xxxx" value={form.telepon} className="w-full bg-zinc-900 border border-zinc-800 p-3.5 rounded-2xl text-white focus:border-amber-500 outline-none font-bold text-xs" onChange={(e) => setForm({...form, telepon: e.target.value})} />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <div className="space-y-1">
                <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest px-2">Kasta Member</label>
                <select value={form.level} onChange={(e) => setForm({...form, level: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 text-amber-500 font-black p-3.5 rounded-2xl outline-none focus:border-amber-500 text-xs appearance-none text-center">
                   <option value="REGULAR">REGULAR</option>
                   <option value="SILVER">SILVER</option>
                   <option value="GOLD">GOLD</option>
                   <option value="PLATINUM">PLATINUM</option>
                </select>
             </div>
             <div className="space-y-1">
                <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest px-2">Limit Bon (Rp)</label>
                <input type="number" inputMode="numeric" placeholder="0" value={form.limitPiutang} onChange={(e) => setForm({...form, limitPiutang: Number(e.target.value)})} className="w-full bg-zinc-900 border border-zinc-800 text-white font-black p-3.5 rounded-2xl outline-none focus:border-amber-500 text-xs" />
             </div>
          </div>

          <button type="submit" className="w-full bg-amber-500 text-black py-4 mt-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] flex items-center justify-center gap-2 shadow-[0_10px_20px_rgba(245,158,11,0.2)] active:scale-95 transition-transform">
             {initialData ? 'Simpan Data' : 'Daftarkan Sistem'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;
