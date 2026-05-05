import React, { useState } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { Storefront, UserCircle, Key, EnvelopeSimple, Crown } from 'phosphor-react';

const Login = ({ onGoToRegister }) => { //  Terima prop ini
  const [accessMode, setAccessMode] = useState('karyawan');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert("Akses Ditolak! Email atau Password salah.");
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!email) return alert("Masukkan Email Anda terlebih dahulu!");
    try {
      await sendPasswordResetEmail(auth, email);
      alert("Link pemulihan telah dikirim!");
    } catch (error) {
      alert("Gagal mengirim email.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl mb-4">
            <Storefront size={40} weight="duotone" className="text-amber-500" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-widest uppercase">OBSIDIAN</h1>
          <p className="text-amber-500 text-[10px] font-bold tracking-[0.3em] uppercase">Enterprise Market</p>
        </div>

        <div className="flex bg-zinc-900 p-1 rounded-2xl mb-8 border border-zinc-800">
          <button onClick={() => setAccessMode('karyawan')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl ${accessMode === 'karyawan' ? 'bg-amber-500 text-black' : 'text-zinc-500'}`}>Karyawan</button>
          <button onClick={() => setAccessMode('owner')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl ${accessMode === 'owner' ? 'bg-zinc-800 text-amber-500' : 'text-zinc-500'}`}>Owner</button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <EnvelopeSimple className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input required type="email" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 py-4 pl-12 rounded-2xl text-white outline-none focus:border-amber-500 font-bold" />
          </div>
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input required type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 py-4 pl-12 rounded-2xl text-white outline-none focus:border-amber-500 font-bold" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black uppercase tracking-widest active:scale-95 transition-all">
            {loading ? 'MEMPROSES...' : 'MASUK KE TERMINAL'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button onClick={onGoToRegister} className="text-zinc-500 text-[10px] font-bold hover:text-white uppercase tracking-widest">
             Belum mendaftarkan perusahaan? Klik disini.
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
