import React, { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { Gear, IdentificationCard, ShieldCheck, PlusCircle, Printer, Trash, Info } from 'phosphor-react';

const OwnerSettings = () => {
  const { settings, setSettings, saveSettings, loading } = useSettings();
  const [activeTab, setActiveTab] = useState('BRANDING');

  if (loading) return <div className="h-full flex items-center justify-center text-amber-500 animate-pulse font-black">SYNCING COMMAND CENTER...</div>;

  const updateIdentity = (key, value) => {
    setSettings({
      ...settings,
      identity: { ...settings.identity, [key]: value.toUpperCase() }
    });
  };

  return (
    <div className="w-full h-full bg-zinc-950 flex flex-col relative overflow-hidden">
      {/* 🚀 NAVIGATION TABS */}
      <div className="shrink-0 p-4 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md flex gap-2 overflow-x-auto scrollbar-hide">
         {[
           { id: 'BRANDING', icon: <IdentificationCard/>, label: 'Invoice Identity' },
           { id: 'ACCESS', icon: <ShieldCheck/>, label: 'Access Control' },
           { id: 'DIVISIONS', icon: <PlusCircle/>, label: 'Divisions' }
         ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-5 py-2.5 rounded-xl flex items-center gap-2 text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-amber-500 text-black' : 'text-zinc-500 border border-zinc-900'}`}>
               {t.icon} {t.label}
            </button>
         ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6 pb-32 scrollbar-hide">
         {/* 🧾 TAB 1: ADVANCED INVOICE DESIGNER */}
         {activeTab === 'BRANDING' && (
            <div className="max-w-xl mx-auto space-y-6 animate-in fade-in duration-500">
               <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-[2.5rem] space-y-5">
                  <h3 className="text-white font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-2 mb-4">
                     <Printer weight="fill" className="text-amber-500"/> Faktur & Invoice Layout
                  </h3>
                  
                  <div className="space-y-4">
                     <div className="grid grid-cols-1 gap-4">
                        <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                           <label className="text-[7px] text-zinc-500 font-black uppercase mb-1 block ml-1">Header (Nama Toko/PT)</label>
                           <input type="text" value={settings.identity.name} onChange={e => updateIdentity('name', e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-xs" />
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                           <label className="text-[7px] text-zinc-500 font-black uppercase mb-1 block ml-1">Slogan / Deskripsi Singkat</label>
                           <input type="text" value={settings.identity.slogan} onChange={e => updateIdentity('slogan', e.target.value)} className="w-full bg-transparent text-amber-500/70 font-bold outline-none text-[10px]" />
                        </div>
                     </div>

                     <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                        <label className="text-[7px] text-zinc-500 font-black uppercase mb-1 block ml-1">Alamat Lengkap & Lokasi</label>
                        <textarea rows="2" value={settings.identity.address} onChange={e => updateIdentity('address', e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-[10px] resize-none" />
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                           <label className="text-[7px] text-zinc-500 font-black uppercase mb-1 block ml-1">No. WhatsApp / Telp</label>
                           <input type="text" value={settings.identity.phone} onChange={e => updateIdentity('phone', e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-xs" />
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                           <label className="text-[7px] text-zinc-500 font-black uppercase mb-1 block ml-1">Info Rekening / Payment</label>
                           <input type="text" value={settings.identity.paymentInfo} onChange={e => updateIdentity('paymentInfo', e.target.value)} className="w-full bg-transparent text-white font-bold outline-none text-[10px]" />
                        </div>
                     </div>

                     <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                        <label className="text-[7px] text-zinc-500 font-black uppercase mb-1 block ml-1">Footer Note (Catatan Bawah)</label>
                        <input type="text" value={settings.identity.footerNote} onChange={e => updateIdentity('footerNote', e.target.value)} className="w-full bg-transparent text-zinc-400 font-bold outline-none text-[10px]" />
                     </div>
                  </div>
               </div>

               <div className="bg-blue-950/10 border border-blue-900/30 p-4 rounded-2xl flex items-start gap-3">
                  <Info weight="fill" className="text-blue-500 mt-1" size={16}/>
                  <p className="text-[8px] text-blue-400 font-bold uppercase leading-relaxed">
                     Semua data di atas akan otomatis dicetak pada PDF Faktur Penjualan, Surat Jalan, dan Purchase Order (PO). Owner bisa merubah konsep identitas kapanpun tanpa campur tangan sistem.
                  </p>
               </div>
            </div>
         )}

         {/* 🔐 TAB 2: ACCESS MATRIX */}
         {activeTab === 'ACCESS' && (
            <div className="max-w-2xl mx-auto space-y-4 animate-in slide-in-from-right-4 duration-500">
               <h3 className="text-white font-black uppercase text-[10px] tracking-widest mb-4 ml-2">Hierarchy Access Matrix</h3>
               <div className="grid gap-3">
                  {settings.divisions.map(role => (
                     <div key={role} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-[2rem]">
                        <div className="flex justify-between items-center mb-4 border-b border-zinc-800 pb-3">
                           <span className="text-amber-500 font-black text-xs italic">{role}</span>
                           <span className="text-[7px] text-zinc-600 font-black uppercase tracking-widest">Akses Menu Khusus</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {['pos', 'etalase', 'pelanggan', 'gudang', 'transfer', 'pengadaan', 'opex', 'payroll', 'ledger', 'lapangan', 'pesanan_to'].map(menuId => {
                              const isAllowed = settings.permissions[role]?.includes(menuId);
                              return (
                                 <button key={menuId} onClick={() => {
                                    let current = settings.permissions[role] || [];
                                    if(isAllowed) current = current.filter(m => m !== menuId);
                                    else current = [...current, menuId];
                                    setSettings({...settings, permissions: {...settings.permissions, [role]: current}});
                                 }} className={`px-3 py-2 rounded-xl text-[8px] font-black uppercase border transition-all ${isAllowed ? 'bg-green-500/10 border-green-500 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 'bg-zinc-950 border-zinc-800 text-zinc-700'}`}>
                                    {menuId.replace('_', ' ')}
                                 </button>
                              );
                           })}
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         )}

         {/* ➕ TAB 3: DIVISION BUILDER */}
         {activeTab === 'DIVISIONS' && (
            <div className="max-w-xl mx-auto animate-in slide-in-from-right-4 duration-500">
               <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-[2.5rem] mb-6">
                  <h3 className="text-white font-black uppercase text-[10px] tracking-widest mb-6 flex items-center gap-2">
                     <PlusCircle weight="fill" className="text-amber-500"/> Division Builder
                  </h3>
                  
                  <div className="flex gap-2 mb-8">
                     <input 
                        id="newDivisionInput"
                        type="text" 
                        placeholder="MISAL: MARKETING" 
                        className="flex-1 bg-zinc-950 border border-zinc-800 p-4 rounded-2xl text-white font-black text-[10px] uppercase outline-none focus:border-amber-500"
                     />
                     <button 
                        onClick={() => {
                           const input = document.getElementById('newDivisionInput');
                           if(!input.value) return alert("Isi nama divisinya dulu!");
                           const name = input.value.toUpperCase().replace(/\s+/g, '_');
                           if(settings.divisions.includes(name)) return alert("Divisi sudah ada!");
                           setSettings({...settings, divisions: [...settings.divisions, name]});
                           input.value = '';
                        }}
                        className="bg-amber-500 text-black px-6 rounded-2xl font-black text-[10px] uppercase active:scale-95"
                     >
                        Tambah
                     </button>
                  </div>

                  <div className="space-y-2">
                     <p className="text-[7px] text-zinc-500 font-black uppercase tracking-widest ml-2 mb-2">Active Divisions</p>
                     {settings.divisions.map((div, idx) => (
                        <div key={idx} className="bg-zinc-950/50 border border-zinc-800 p-4 rounded-2xl flex justify-between items-center group">
                           <span className="text-white font-black text-[10px] tracking-widest">{div}</span>
                           <button 
                              onClick={() => {
                                 if(confirm(`Hapus divisi ${div}? Akun dengan role ini tidak akan bisa login!`))
                                 setSettings({...settings, divisions: settings.divisions.filter(d => d !== div)})
                              }}
                              className="text-zinc-800 hover:text-red-500 transition-colors"
                           >
                              <Trash size={16}/>
                           </button>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         )}
      </div>

      {/* 💾 FLOATING SAVE BUTTON */}
      <div className="absolute bottom-6 left-0 right-0 px-6 z-20">
         <button onClick={() => saveSettings(settings)} className="w-full py-5 bg-amber-500 text-black font-black uppercase text-[11px] tracking-[0.3em] rounded-2xl shadow-[0_15px_40px_rgba(245,158,11,0.3)] active:scale-95 transition-all">
            Authorized Update & Sync
         </button>
      </div>
    </div>
  );
};

export default OwnerSettings;
