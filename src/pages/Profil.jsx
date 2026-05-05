import React, { useState, useEffect } from 'react';
import { auth, database } from '../firebaseConfig';
import { updateProfile, signOut } from 'firebase/auth';
import { ref, update } from 'firebase/database';
import { UserCircleGear, SignOut, CheckCircle } from 'phosphor-react';
const Profil = () => {
  const [nama, setNama] = useState('');
  useEffect(() => { if (auth.currentUser) setNama(auth.currentUser.displayName || ''); }, []);
  const handleUpdate = async () => {
    try { await updateProfile(auth.currentUser, { displayName: nama }); await update(ref(database, 'Users/' + auth.currentUser.uid), { nama }); alert("Profil Terupdate!"); } 
    catch (err) { alert(err.message); }
  };
  return (
    <div className="p-6 max-w-xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-[2.5rem] shadow-2xl space-y-6">
        <div className="flex items-center gap-4 text-gold-500"><UserCircleGear size={32} weight="fill" /><h2 className="text-xl font-black uppercase tracking-widest">Identity Vault</h2></div>
        <input type="text" value={nama} onChange={(e) => setNama(e.target.value)} className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl py-4 px-4 text-white outline-none focus:border-gold-500 transition-all font-bold" />
        <button onClick={handleUpdate} className="w-full bg-gold-500 text-black font-black py-4 rounded-2xl uppercase text-xs tracking-widest active:scale-95 transition-all">Update Identity</button>
        <div className="pt-6 border-t border-zinc-900">
          <button onClick={() => signOut(auth)} className="w-full bg-red-500/10 text-red-500 font-black py-4 rounded-2xl flex items-center justify-center gap-3 uppercase text-[10px] tracking-widest transition-all border border-red-500/20">
            <SignOut size={18} weight="bold" /> Destroy Session (Logout)
          </button>
        </div>
      </div>
    </div>
  );
};
export default Profil;
