import React, { useState, useEffect } from 'react';
import { auth, database } from '../firebaseConfig';
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth';
import { ref, set, serverTimestamp, get, child } from 'firebase/database';
import { CheckCircle, WarningCircle, ArrowLeft, ArrowsClockwise, EnvelopeSimple, LockKey, UserCircle, Buildings, Fingerprint } from 'phosphor-react';

const Register = ({ onGoToLogin }) => {
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nama, setNama] = useState('');
  const [perusahaan, setPerusahaan] = useState('');

  // Resume session
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('registerData') || '{}');
    if (saved.nama) setNama(saved.nama);
    if (saved.perusahaan) setPerusahaan(saved.perusahaan);
  }, []);

  useEffect(() => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      setStep('verify');
      setEmail(auth.currentUser.email);
    }
  }, []);

  // 🏭 MESIN PENCETAK ID PERUSAHAAN (TENANT ID)
  const generateCompanyCode = async (uid) => {
    let code;
    let exists = true;
    while (exists) {
      code = `OM-${uid.slice(0, 2).toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`;
      const snapshot = await get(child(ref(database), `codes/${code}`));
      exists = snapshot.exists();
    }
    await set(ref(database, `codes/${code}`), true);
    return code;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password || !nama || !perusahaan) return setErrorMsg('Lengkapi semua data!');
    if (password.length < 6) return setErrorMsg('Password minimal 6 karakter');

    setLoading(true);
    try {
      localStorage.setItem('registerData', JSON.stringify({ nama, perusahaan }));
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(userCredential.user);
      setStep('verify');
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') setErrorMsg('Email sudah terdaftar. Silakan login.');
      else setErrorMsg(error.message);
    }
    setLoading(false);
  };

  // 🛡️ EKSEKUSI PEMBUATAN AKUN & BRANKAS
  const handleCheckVerification = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const user = auth.currentUser;
      if (!user) {
        setErrorMsg('Sesi hilang, silakan login ulang');
        setStep('form');
        return;
      }
      await user.reload();
      if (!user.emailVerified) {
        setErrorMsg('Email belum diverifikasi, cek inbox/spam');
        setLoading(false);
        return;
      }
      const saved = JSON.parse(localStorage.getItem('registerData') || '{}');
      const finalNama = (saved.nama || nama || 'OWNER').toUpperCase();
      const finalPerusahaan = (saved.perusahaan || perusahaan || 'PERUSAHAAN').toUpperCase();
      
      // MENGHASILKAN TENANT ID UNTUK TOKO BARU
      const newCode = await generateCompanyCode(user.uid);

      await set(ref(database, 'Users/' + user.uid), {
        uid: user.uid, 
        email: user.email, 
        nama: finalNama, 
        perusahaan: finalPerusahaan,
        role: 'OWNER', 
        status: 'Aktif',
        company_code: newCode, 
        createdAt: serverTimestamp()
      });
      
      localStorage.removeItem('registerData');
      setGeneratedCode(newCode);
      setSuccessMsg('Workspace berhasil dibangun!');
      setStep('success');
    } catch (error) {
      setErrorMsg('Terjadi kesalahan, coba lagi');
    }
    setLoading(false);
  };

  const handleResend = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
    alert('Email verifikasi telah dikirim ulang!');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-black text-white relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
      
      {/* Efek Cahaya Obsidian Gold (Sama persis dengan Login.jsx) */}
      <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[50%] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[50%] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-sm relative z-10">
        
        {/* LOGO AREA */}
        <div className="flex flex-col items-center justify-center mb-10">
          <div className="relative mb-6">
            <div className="w-20 h-20 bg-zinc-950 border border-amber-500/30 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.15)] transform rotate-3">
               <span className="text-3xl font-black text-amber-500 tracking-tighter italic drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]">OM</span>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-black rounded-full p-1 border border-zinc-800">
               <Fingerprint size={24} weight="fill" className="text-amber-500 animate-pulse" />
            </div>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-[0.3em] italic text-center text-white">
            Obsidian <span className="text-amber-500">Terminal</span>
          </h1>
          <p className="text-[9px] font-bold text-zinc-500 tracking-[0.5em] mt-1 uppercase text-center">Deployment Setup</p>
        </div>

        {/* NOTIFIKASI ERROR/SUKSES */}
        {errorMsg && (
          <div className="bg-red-950/30 border border-red-900/50 p-4 rounded-2xl flex items-start gap-3 text-red-400 mb-6 animate-pulse backdrop-blur-sm">
            <WarningCircle size={20} weight="fill" className="shrink-0 mt-0.5 text-red-500" />
            <p className="text-[9px] font-bold uppercase tracking-widest leading-relaxed">{errorMsg}</p>
          </div>
        )}

        <div className="bg-zinc-900/40 p-8 rounded-[2.5rem] border border-zinc-800 shadow-2xl backdrop-blur-xl relative">
          
          <h2 className="text-[10px] text-center font-black text-amber-500 uppercase tracking-[0.4em] mb-8">
            {step === 'form' ? 'Initialize Workspace' : step === 'verify' ? 'Identity Verification' : 'System Ready'}
          </h2>

          {/* STEP 1: FORM PENDAFTARAN */}
          {step === 'form' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="relative">
                <UserCircle size={18} className="absolute left-4 top-[15px] text-zinc-500" />
                <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="NAMA LENGKAP (CEO)" className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-white text-xs font-bold outline-none focus:border-amber-500 transition-colors shadow-inner placeholder:text-zinc-700 uppercase" />
              </div>
              <div className="relative">
                <Buildings size={18} className="absolute left-4 top-[15px] text-zinc-500" />
                <input value={perusahaan} onChange={(e) => setPerusahaan(e.target.value)} placeholder="NAMA PERUSAHAAN" className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-amber-500 text-xs font-bold outline-none focus:border-amber-500 transition-colors shadow-inner placeholder:text-zinc-700 uppercase" />
              </div>
              <div className="relative">
                <EnvelopeSimple size={18} className="absolute left-4 top-[15px] text-zinc-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="EMAIL AKTIF (UNTUK LOGIN)" className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-white text-xs font-bold outline-none focus:border-amber-500 transition-colors shadow-inner placeholder:text-zinc-700" />
              </div>
              <div className="relative">
                <LockKey size={18} className="absolute left-4 top-[15px] text-zinc-500" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="BUAT SECURITY KEY" className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-white text-xs font-bold outline-none focus:border-amber-500 transition-colors shadow-inner placeholder:text-zinc-700" />
              </div>

              <button disabled={loading} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-[0_0_30px_rgba(245,158,11,0.2)] active:scale-95 transition-all mt-6 disabled:opacity-50 flex justify-center items-center gap-2">
                {loading ? 'MEMPROSES...' : 'Deploy System'}
              </button>
            </form>
          )}

          {/* STEP 2: VERIFIKASI */}
          {step === 'verify' && (
            <div className="text-center space-y-6">
              <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-3xl">
                <p className="text-[10px] text-zinc-400 leading-relaxed uppercase font-bold tracking-widest">
                  Security link sent to: <br/><br/>
                  <span className="text-amber-500 text-xs">{email}</span><br/><br/>
                  Check your inbox or spam folder.
                </p>
              </div>
              <button onClick={handleCheckVerification} disabled={loading} className="w-full py-4 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all">
                <ArrowsClockwise size={18} weight="bold" className={loading ? "animate-spin" : ""} />
                {loading ? 'VERIFYING...' : 'VERIFICATION DONE'}
              </button>
              <div className="flex flex-col gap-4 pt-4 border-t border-zinc-800">
                <button onClick={handleResend} className="text-[9px] text-amber-500 font-black uppercase tracking-widest hover:text-white transition-colors">Resend Security Link</button>
                <button onClick={() => { signOut(auth); setStep('form'); }} className="text-[9px] text-zinc-600 font-black uppercase tracking-widest hover:text-white transition-colors">Change Email Address</button>
              </div>
            </div>
          )}

          {/* STEP 3: SUKSES */}
          {step === 'success' && (
            <div className="text-center space-y-6 animate-in zoom-in duration-500">
              <div className="bg-green-500/10 border border-green-500/30 p-6 rounded-[2rem]">
                <CheckCircle size={56} weight="fill" className="text-green-500 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                <p className="text-[9px] text-zinc-400 uppercase font-black tracking-[0.2em] mb-3">Workspace ID Generated:</p>
                <div className="bg-zinc-950 py-5 rounded-2xl border border-amber-500/50 shadow-inner">
                  <p className="text-3xl font-black text-amber-500 tracking-[0.2em]">{generatedCode}</p>
                </div>
                <p className="text-[8px] text-zinc-500 uppercase font-bold mt-3">* Simpan ID ini untuk login karyawan Anda.</p>
              </div>
              <button onClick={() => { signOut(auth); onGoToLogin(); }} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:bg-amber-400 active:scale-95 transition-all">
                Proceed to Gateway
              </button>
            </div>
          )}
        </div>

        {step === 'form' && (
          <button onClick={onGoToLogin} className="mt-8 w-full text-[10px] font-black text-zinc-600 hover:text-white uppercase tracking-[0.3em] flex items-center justify-center gap-2 transition-all">
            <ArrowLeft size={16} weight="bold" /> Back to Gateway
          </button>
        )}
      </div>
    </div>
  );
};

export default Register;
