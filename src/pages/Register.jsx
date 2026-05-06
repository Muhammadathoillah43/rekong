import React, { useState } from 'react';
import { auth } from '../firebaseConfig';
import { useRegister } from '../hooks/useRegister';
import { 
  WarningCircle, ArrowLeft, ArrowsClockwise, EnvelopeSimple, 
  LockKey, UserCircle, Buildings, MapPin, WhatsappLogo, Fingerprint, 
  CheckCircle, Eye, EyeSlash 
} from 'phosphor-react';

const Register = ({ onGoToLogin }) => {
  const { step, loading, errorMsg, generatedCode, executeRegister, checkVerification, resetAll } = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  
  const [form, setForm] = useState({
    nama: '', perusahaan: '', alamat: '', whatsapp: '', email: '', password: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simpan nama perusahaan ke memori agar terbaca di layar Login nanti
    localStorage.setItem('company_name', form.perusahaan.toUpperCase());
    executeRegister(form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-black text-white relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[50%] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="w-full max-w-sm relative z-10">
        
        {/* 🏢 LOGO AREA - DYNAMIC BRANDING */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <div className="w-16 h-16 bg-zinc-950 border border-amber-500/30 rounded-2xl flex items-center justify-center shadow-2xl">
               <span className="text-2xl font-black text-amber-500 italic">
                 {form.perusahaan ? form.perusahaan.charAt(0).toUpperCase() : 'OM'}
               </span>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-black rounded-full p-1 border border-zinc-800">
               <Fingerprint size={20} className="text-amber-500" />
            </div>
          </div>
          
          <h1 className="text-xl font-black uppercase tracking-widest text-white text-center px-4">
            {form.perusahaan ? (
              <>BUILDING <span className="text-amber-500">{form.perusahaan}</span></>
            ) : (
              <>DEPLOYMENT <span className="text-amber-500">CORE</span></>
            )}
          </h1>
          <p className="text-[8px] font-bold text-zinc-600 tracking-[0.5em] uppercase mt-2">Enterprise Infrastructure</p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-start gap-3 mb-6 animate-pulse">
            <WarningCircle size={20} className="text-red-500 shrink-0" />
            <p className="text-[10px] font-bold uppercase text-red-500">{errorMsg}</p>
          </div>
        )}

        <div className="bg-zinc-900/40 p-8 rounded-[2.5rem] border border-zinc-800 shadow-2xl backdrop-blur-xl">
          <h2 className="text-[10px] text-center font-black text-amber-500 uppercase tracking-[0.4em] mb-8">
            {step === 'form' ? 'Initialize Workspace' : step === 'verify' ? 'Identity Verification' : 'System Ready'}
          </h2>

          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input isCaps={true} icon={<UserCircle/>} placeholder="NAMA LENGKAP (CEO)" value={form.nama} onChange={v => setForm({...form, nama: v})} />
              <Input isCaps={true} icon={<Buildings/>} placeholder="NAMA PERUSAHAAN" value={form.perusahaan} onChange={v => setForm({...form, perusahaan: v})} color="text-amber-500" />
              <Input isCaps={true} icon={<MapPin/>} placeholder="ALAMAT PUSAT" value={form.alamat} onChange={v => setForm({...form, alamat: v})} />
              <Input icon={<WhatsappLogo/>} placeholder="NOMOR WA BISNIS" value={form.whatsapp} onChange={v => setForm({...form, whatsapp: v})} type="tel" />
              <div className="pt-2 border-t border-zinc-800 my-2"></div>
              
              <Input icon={<EnvelopeSimple/>} placeholder="EMAIL LOGIN" value={form.email} onChange={v => setForm({...form, email: v})} type="email" />
              
              {/* PASSWORD DENGAN MATA */}
              <Input 
                icon={<LockKey/>} 
                placeholder="SECURITY KEY" 
                value={form.password} 
                onChange={v => setForm({...form, password: v})} 
                type={showPassword ? "text" : "password"}
                hasToggle={true}
                show={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />

              <button disabled={loading} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all mt-4 disabled:opacity-50">
                {loading ? 'INITIATING...' : 'Deploy System'}
              </button>
            </form>
          )}

          {step === 'verify' && (
            <div className="text-center space-y-6">
              <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-3xl">
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                  Verifikasi email terkirim ke: <br/><br/>
                  <span className="text-amber-500 text-xs">{form.email}</span>
                </p>
              </div>
              <button onClick={() => checkVerification(auth)} disabled={loading} className="w-full py-4 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95 transition-all">
                <ArrowsClockwise size={18} className={loading ? "animate-spin" : ""} />
                {loading ? 'VERIFYING...' : 'VERIFICATION DONE'}
              </button>
              <button onClick={resetAll} className="text-[9px] text-zinc-600 font-black uppercase hover:text-white transition-colors">Change Identity Data</button>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center space-y-6">
              <div className="bg-green-500/10 border border-green-500/30 p-6 rounded-[2rem]">
                <CheckCircle size={48} weight="fill" className="text-green-500 mx-auto mb-4" />
                <p className="text-[9px] text-zinc-400 uppercase font-black mb-3">Workspace ID:</p>
                <div className="bg-zinc-950 py-4 rounded-xl border border-amber-500/50">
                  <p className="text-2xl font-black text-amber-500 tracking-widest">{generatedCode}</p>
                </div>
              </div>
              <button onClick={onGoToLogin} className="w-full py-4 bg-amber-500 text-black rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all">
                Proceed to Gateway
              </button>
            </div>
          )}
        </div>

        {step === 'form' && (
          <button onClick={onGoToLogin} className="mt-8 w-full text-[10px] font-black text-zinc-600 hover:text-white uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
            <ArrowLeft size={16} /> Back to Gateway
          </button>
        )}
      </div>
    </div>
  );
};

// Reusable Input Component
const Input = ({ icon, placeholder, value, onChange, type = "text", color = "text-white", isCaps = false, hasToggle = false, onToggle, show }) => (
  <div className="relative">
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">{icon}</span>
    <input 
      required 
      type={type} 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      placeholder={placeholder} 
      className={`w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 pl-12 ${hasToggle ? 'pr-12' : ''} ${color} text-xs font-bold outline-none focus:border-amber-500 transition-all placeholder:text-zinc-700 ${isCaps ? 'uppercase' : ''}`} 
    />
    {hasToggle && (
      <button 
        type="button" 
        onClick={onToggle}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600"
      >
        {show ? <EyeSlash size={18} /> : <Eye size={18} />}
      </button>
    )}
  </div>
);

export default Register;
