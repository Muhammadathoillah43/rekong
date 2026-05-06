import React, { useState } from 'react';
import { 
  Storefront, UserCircle, Key, EnvelopeSimple, Crown, 
  WarningCircle, Eye, EyeSlash 
} from 'phosphor-react';
import { useAuth } from '../hooks/useAuth';

const Login = ({ onGoToRegister }) => {
  const { login, loading, errorMsg, setErrorMsg } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accessMode, setAccessMode] = useState('owner');
  const [showPassword, setShowPassword] = useState(false); 

  // Ambil Nama Perusahaan dari memori HP (Jika ada)
  const storedCompanyName = localStorage.getItem('company_name');

  const handleLogin = async (e) => {
    e.preventDefault();
    await login(email, password, accessMode);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="w-full max-w-sm relative z-10">
        
        {/* 🏢 HEADER - BRAND FOCUS */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl mb-4 text-amber-500">
            <Storefront size={40} weight="duotone" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-widest uppercase italic leading-none text-center">
            {storedCompanyName || 'OBSIDIAN'}
          </h1>
          <p className="text-amber-500 text-[10px] font-bold tracking-[0.3em] uppercase mt-2">
            {storedCompanyName ? 'Authorized Terminal' : 'Enterprise Market'}
          </p>
        </div>

        <div className="flex bg-zinc-900/50 p-1 rounded-2xl mb-6 border border-zinc-800">
          <button type="button" onClick={() => setAccessMode('owner')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl flex justify-center items-center gap-2 transition-all ${accessMode === 'owner' ? 'bg-amber-500 text-black shadow-lg' : 'text-zinc-500'}`}>
            <Crown size={16} weight="fill" /> Owner
          </button>
          <button type="button" onClick={() => setAccessMode('karyawan')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl flex justify-center items-center gap-2 transition-all ${accessMode === 'karyawan' ? 'bg-zinc-800 text-amber-500 border border-zinc-700' : 'text-zinc-500'}`}>
            <UserCircle size={16} weight="bold" /> Staf
          </button>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 animate-pulse">
            <WarningCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-red-500 text-[10px] font-bold leading-relaxed">{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <EnvelopeSimple className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input required type="email" placeholder="Email Gmail (Resmi)" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 py-4 pl-12 rounded-2xl text-white outline-none focus:border-amber-500 font-bold placeholder:text-zinc-700 transition-all" />
          </div>

          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input 
              required 
              type={showPassword ? "text" : "password"} 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full bg-zinc-900 border border-zinc-800 py-4 pl-12 pr-12 rounded-2xl text-white outline-none focus:border-amber-500 font-bold placeholder:text-zinc-700 transition-all" 
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-amber-500 transition-colors"
            >
              {showPassword ? <EyeSlash size={20} weight="bold" /> : <Eye size={20} weight="bold" />}
            </button>
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] active:scale-95 transition-all mt-2 disabled:opacity-50">
            {loading ? 'MENGECEK OTORITAS...' : 'MASUK KE TERMINAL'}
          </button>
        </form>

        <div className="text-center mt-8">
          <button type="button" onClick={onGoToRegister} className="text-zinc-600 text-[10px] font-bold hover:text-white uppercase tracking-widest transition-colors">
             Belum mendaftarkan perusahaan? Klik disini.
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
