import React, { useState } from 'react';
import { useTeam } from '../hooks/useTeam';
import { UserPlus, ShieldCheck, IdentificationCard, Gear, X } from 'phosphor-react';

const ALL_MENUS = [
  { id: 'dashboard', name: 'Dashboard Terminal' },
  { id: 'pos', name: 'Kasir (POS)' },
  { id: 'etalase', name: 'Etalase Toko' },
  { id: 'pelanggan', name: 'Buku Pelanggan' },
  { id: 'promo', name: 'Sistem Promo' },
  { id: 'gudang', name: 'Central Vault (Gudang)' },
  { id: 'transfer', name: 'Logistics / Transfer' },
  { id: 'pengadaan', name: 'Supply Dock (PO)' },
  { id: 'ledger', name: 'Hutang Piutang' },
  { id: 'opex', name: 'Biaya Operasional' },
  { id: 'payroll', name: 'Gaji Karyawan' }
];

const TeamManager = ({ user }) => {
  const logic = useTeam(user);
  const [selectedMember, setSelectedMember] = useState(null); 
  const [tempPerms, setTempPerms] = useState([]); 

  if (user?.role !== 'OWNER') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 text-center">
         <ShieldCheck size={80} weight="duotone" className="text-red-500 mb-4 animate-pulse" />
         <h1 className="text-white font-black uppercase tracking-widest">Akses Terlarang</h1>
         <p className="text-zinc-500 text-xs mt-2 uppercase">Hanya CEO yang bisa mengelola armada tim.</p>
      </div>
    );
  }

  const openPermissionDrawer = (member) => {
     setSelectedMember(member);
     setTempPerms(member.custom_permissions || []);
  };

  const handleTogglePerm = (menuId) => {
     if (tempPerms.includes(menuId)) setTempPerms(tempPerms.filter(m => m !== menuId));
     else setTempPerms([...tempPerms, menuId]);
  };

  const handleSavePerms = () => {
     logic.updateCustomPermissions(selectedMember.id, tempPerms);
     setSelectedMember(null);
  };

  return (
    <div className="w-full h-full bg-zinc-950 flex flex-col relative overflow-hidden">
      
      {/* 🚀 HEADER PREMIUM */}
      <div className="shrink-0 p-6 flex justify-between items-end border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-xl z-10">
         <div>
            <h1 className="text-2xl font-black text-white italic tracking-tighter">ELITE<span className="text-amber-500">SQUAD</span></h1>
            <p className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.3em] mt-1">Management Terminal</p>
         </div>
         <button onClick={() => logic.setIsSheetOpen(true)} className="bg-amber-500 text-black px-4 py-2.5 rounded-xl flex items-center gap-2 font-black text-[10px] uppercase shadow-[0_0_20px_rgba(245,158,11,0.2)] active:scale-95 transition-all">
            <UserPlus weight="fill" size={16}/> Tambah
         </button>
      </div>

      {/* 📦 LIST ANGGOTA TIM (MOBILE OPTIMIZED) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32 scrollbar-hide">
         {logic.loading ? (
            <div className="py-10 text-center text-amber-500 animate-pulse font-black text-[10px] uppercase tracking-[0.4em]">Menarik Data Intelijen...</div>
         ) : logic.members.map(member => (
            <div key={member.id} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-[2rem] flex flex-col gap-4 relative overflow-hidden shadow-lg">
               
               {/* BARIS ATAS: FOTO, NAMA, ID */}
               <div className="flex items-center gap-4 z-10">
                  <div className="w-14 h-14 shrink-0 bg-zinc-800 rounded-2xl flex items-center justify-center text-amber-500 shadow-inner">
                     <IdentificationCard size={28} weight="duotone" />
                  </div>
                  <div className="flex-1 truncate">
                     <h3 className="text-white font-black uppercase text-sm truncate">{member.fullName}</h3>
                     <p className="text-[9px] text-zinc-500 font-bold tracking-widest mt-0.5 truncate">ID: {member.username}</p>
                     <div className="flex items-center gap-1.5 mt-1">
                        <ShieldCheck size={12} weight="fill" className="text-amber-500"/>
                        <span className="text-[8px] font-black text-amber-500/70 uppercase tracking-widest">{member.role}</span>
                     </div>
                  </div>
               </div>

               {/* BARIS BAWAH: TOMBOL STATUS & TOMBOL AKSES */}
               <div className="flex justify-between items-center pt-4 border-t border-zinc-800/50 z-10">
                  
                  {/* SAKELAR AKTIF/OFF */}
                  <button 
                     onClick={() => logic.toggleMemberStatus(member.id, member.status)}
                     className={`flex-1 max-w-[120px] py-2.5 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 flex justify-center items-center ${member.status === 'AKTIF' ? 'text-green-400 border-green-500/50 bg-green-950/40 shadow-[0_0_15px_rgba(34,197,94,0.15)]' : 'text-red-400 border-red-500/50 bg-red-950/40 shadow-[0_0_15px_rgba(239,68,68,0.15)]'}`}
                  >
                     {member.status === 'AKTIF' ? 'STATUS: AKTIF' : 'STATUS: OFF'}
                  </button>

                  {/* TOMBOL GEAR (SETTING AKSES) - SEKARANG LEBAR & JELAS */}
                  <button 
                     onClick={() => openPermissionDrawer(member)} 
                     className="px-5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl flex items-center justify-center gap-2 text-zinc-300 hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all active:scale-95 shadow-md"
                  >
                     <Gear weight="fill" size={16}/>
                     <span className="text-[9px] font-black uppercase tracking-widest">Hak Akses</span>
                  </button>
               </div>

            </div>
         ))}
      </div>

      {/* 🔐 LACI HAK AKSES KHUSUS VIP (VERSI GRANULAR) */}
{selectedMember && (
   <div className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-end justify-center animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-zinc-950 border-t-2 border-amber-500/50 rounded-t-[2.5rem] p-6 shadow-[0_-20px_50px_rgba(0,0,0,1)] animate-in slide-in-from-bottom-full duration-300 h-[85vh] flex flex-col pb-safe">
         
         <div className="flex justify-between items-center mb-5 shrink-0">
            <div>
               <h2 className="text-white font-black uppercase tracking-widest flex items-center gap-2"><Gear weight="fill" className="text-amber-500"/> Izin Khusus VIP</h2>
               <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mt-1">{selectedMember.fullName}</p>
            </div>
            <button onClick={() => setSelectedMember(null)} className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 active:scale-90"><X weight="bold"/></button>
         </div>

         <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide pb-4">
            {ALL_MENUS.map(menu => {
               // Ambil izin granular yang sudah ada untuk user ini (jika ada)
               const currentPerms = tempPerms[menu.id] || [];
               
               const toggleAction = (action) => {
                  let newActions = [...currentPerms];
                  if (newActions.includes(action)) newActions = newActions.filter(a => a !== action);
                  else newActions.push(action);

                  // Otomatisasi: Jika klik apapun selain read, maka read harus nyala. 
                  // Jika read dimatikan, semua aksi ikut mati.
                  if (action !== 'read' && !newActions.includes('read')) newActions.push('read');
                  if (action === 'read' && !newActions.includes('read')) newActions = [];

                  setTempPerms({ ...tempPerms, [menu.id]: newActions });
               };

               return (
                  <div key={menu.id} className={`p-4 border rounded-2xl transition-all ${currentPerms.includes('read') ? 'bg-zinc-900/50 border-zinc-700' : 'bg-zinc-950 border-zinc-900'}`}>
                     <p className={`text-[10px] font-black uppercase mb-3 ${currentPerms.includes('read') ? 'text-white' : 'text-zinc-700'}`}>{menu.name}</p>
                     <div className="flex gap-2 flex-wrap">
                        {['read', 'create', 'update', 'delete'].map(action => {
                           const isActive = currentPerms.includes(action);
                           const color = action === 'delete' ? 'red' : action === 'update' ? 'blue' : action === 'create' ? 'emerald' : 'amber';
                           return (
                              <button 
                                 key={action} 
                                 onClick={() => toggleAction(action)}
                                 className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase border transition-all active:scale-90 ${isActive ? `bg-${color}-500/20 border-${color}-500 text-${color}-400` : 'bg-zinc-950 border-zinc-800 text-zinc-700'}`}
                              >
                                 {action}
                              </button>
                           )
                        })}
                     </div>
                  </div>
               );
            })}
         </div>

         <button 
            onClick={() => { logic.updateCustomPermissions(selectedMember.id, tempPerms); setSelectedMember(null); }} 
            className="mt-2 shrink-0 w-full py-4 bg-amber-500 text-black font-black uppercase text-[10px] tracking-[0.2em] rounded-xl active:scale-95 transition-all shadow-lg shadow-amber-500/20"
         >
            Simpan Otorisasi VIP
         </button>
      </div>
   </div>
)}

      {/* 📝 LACI FORM TAMBAH KARYAWAN */}
      {logic.isSheetOpen && (
         <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-end justify-center">
            <div className="w-full max-w-md bg-zinc-950 border-t-2 border-amber-500/50 rounded-t-[3rem] p-8 shadow-[0_-20px_50px_rgba(0,0,0,1)] animate-in slide-in-from-bottom-full duration-300 pb-safe">
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-white font-black uppercase tracking-widest flex items-center gap-2">
                     <UserPlus weight="fill" className="text-amber-500"/> Registrasi Tim
                  </h2>
                  <button onClick={() => logic.setIsSheetOpen(false)} className="text-zinc-500 text-xs font-black uppercase">Batal</button>
               </div>

               <div className="space-y-4">
                  <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                     <label className="text-[7px] text-zinc-500 uppercase font-black block mb-2 tracking-widest">Nama Lengkap</label>
                     <input type="text" value={logic.formData.fullName} onChange={e => logic.setFormData({...logic.formData, fullName: e.target.value.toUpperCase()})} className="w-full bg-transparent text-white font-bold outline-none uppercase text-xs" placeholder="MISAL: BUDI SUDARSONO" />
                  </div>

                                    <div className="grid grid-cols-2 gap-4">
                     <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                        <label className="text-[7px] text-zinc-500 uppercase font-black block mb-2 tracking-widest">Alamat Email Aktif</label>
                        <input type="email" value={logic.formData.email} onChange={e => logic.setFormData({...logic.formData, email: e.target.value})} className="w-full bg-transparent text-white font-bold outline-none text-xs" placeholder="karyawan@gmail.com" />
                     </div>
                     <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                        <label className="text-[7px] text-zinc-500 uppercase font-black block mb-2 tracking-widest">Password Sementara</label>
                        <input type="text" value={logic.formData.password} onChange={e => logic.setFormData({...logic.formData, password: e.target.value})} className="w-full bg-transparent text-white font-bold outline-none text-xs" placeholder="Minimal 6 huruf/angka" />
                     </div>
                  </div>

                  <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 focus-within:border-amber-500">
                     <label className="text-[7px] text-zinc-500 uppercase font-black block mb-2 tracking-widest">Hak Akses Bawaan (Role)</label>
                     <select value={logic.formData.role} onChange={e => logic.setFormData({...logic.formData, role: e.target.value})} className="w-full bg-transparent text-amber-500 font-black outline-none text-xs appearance-none">
                        <option value="KASIR">KASIR (FRONT STORE)</option>
                        <option value="SALES">SALES LAPANGAN</option>
                        <option value="ADMIN">ADMIN TOKO (GENERAL)</option>
                        <option value="ADMIN_GUDANG">KEPALA GUDANG</option>
                        <option value="ADMIN_FINANCE">FINANCE & LEDGER</option>
                     </select>
                  </div>

                  <button onClick={logic.handleAddMember} disabled={logic.isProcessing} className="w-full py-5 bg-amber-500 text-black font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl shadow-xl shadow-amber-500/20 active:scale-95 transition-all mt-4 disabled:opacity-50">
                     {logic.isProcessing ? 'MEMPROSES...' : 'Otorisasi Anggota Baru'}
                  </button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default TeamManager;
