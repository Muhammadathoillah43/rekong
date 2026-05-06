import React, { useState } from 'react';
import { Storefront, UserCircle, Key, EnvelopeSimple, Crown, WarningCircle } from 'phosphor-react';
import { useAuth } from '../hooks/useAuth';

const Login = ({ onGoToRegister }) => {
  // Panggil semua fitur dari Hook
  const { login, loading, errorMsg, setErrorMsg } = useAuth();
  
  const [accessMode, setAccessMode] = useState('karyawan');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    
    let finalEmail = identifier;
    
    // Logika Keamanan Dual-Gate (Validasi Awal)
    if (accessMode === 'karyawan') {
      if (identifier.includes('@')) {
        return setErrorMsg("Karyawan gunakan Username, bukan Email!");
      }
      finalEmail = `${identifier}@obsidian.com`; 
    } else {
      if (!identifier.includes('@')) {
        return setErrorMsg("Owner wajib menggunakan Email asli!");
      }
    }

    // Tembak ke Hook (Kirim 3 Argumen: Email, Pass, dan Mode)
    await login(finalEmail, password, accessMode);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl mb-4">
            <Storefront size={40} weight="duotone" className="text-amber-500" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-widest uppercase italic">OBSIDIAN</h1>
          <p className="text-amber-500 text-[10px] font-bold tracking-[0.3em] uppercase">Enterprise Market</p>
        </div>

        {/* Tab Karyawan / Owner */}
        <div className="flex bg-zinc-900/50 p-1 rounded-2xl mb-6 border border-zinc-800">
          <button 
            type="button"
            onClick={() => { setAccessMode('karyawan'); setIdentifier(''); setErrorMsg(null); }} 
            className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl flex justify-center items-center gap-2 transition-all ${accessMode === 'karyawan' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-zinc-500'}`}
          >
            <UserCircle size={16} weight="bold" /> Karyawan
          </button>
          <button 
            type="button"
            onClick={() => { setAccessMode('owner'); setIdentifier(''); setErrorMsg(null); }} 
            className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl flex justify-center items-center gap-2 transition-all ${accessMode === 'owner' ? 'bg-zinc-800 text-amber-500 border border-zinc-700' : 'text-zinc-500'}`}
          >
            <Crown size={16} weight="fill" /> Owner
          </button>
        </div>

        {/* 🚀 KOTAK ALERT ERROR (Kini berfungsi sempurna) */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 animate-in slide-in-from-top duration-300">
            <WarningCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-red-500 text-xs font-bold leading-relaxed">{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <EnvelopeSimple className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input 
              required 
              type={accessMode === 'owner' ? 'email' : 'text'} 
              placeholder={accessMode === 'owner' ? 'Email Perusahaan' : 'Username Karyawan'} 
              value={identifier} 
              onChange={(e) => setIdentifier(e.target.value)} 
              className="w-full bg-zinc-900 border border-zinc-800 py-4 pl-12 rounded-2xl text-white outline-none focus:border-amber-500 font-bold placeholder:text-zinc-600 transition-all" 
            />
          </div>
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input 
              required 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full bg-zinc-900 border border-zinc-800 py-4 pl-12 rounded-2xl text-white outline-none focus:border-amber-500 font-bold placeholder:text-zinc-600 transition-all" 
            />
          </div>
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50 mt-2"
          >
            {loading ? 'MENGECEK OTORITAS...' : 'MASUK KE TERMINAL'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button 
            type="button"
            onClick={onGoToRegister} 
            className="text-zinc-500 text-[10px] font-bold hover:text-amber-500 uppercase tracking-widest transition-colors"
          >
             Belum mendaftarkan perusahaan? Klik disini.
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
