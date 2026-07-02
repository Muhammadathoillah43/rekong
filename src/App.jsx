import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthContext } from './context/AuthContext';
import MainApp from './MainApp';
import Login from './pages/Login';
import Register from './pages/Register';

const App = () => {
  const { user, loading, authError } = useAuthContext();
  const [isRegistering, setIsRegistering] = useState(false);

  if (loading) return (
    <div className="bg-zinc-950 min-h-screen text-amber-500 flex justify-center items-center font-black uppercase tracking-widest animate-pulse">
      Initiating Core V8...
    </div>
  );

  if (authError) return (
    <div className="bg-zinc-950 min-h-screen flex flex-col justify-center items-center p-6">
      <Toaster position="top-center" />
      <p className="text-red-500 text-sm font-bold mb-4">Terjadi kesalahan saat memuat sesi:</p>
      <p className="text-zinc-400 text-xs mb-6">{authError}</p>
      <button onClick={() => window.location.reload()} className="bg-amber-500 text-black px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest">
        Muat Ulang
      </button>
    </div>
  );

  // 🛡️ LOGIKA SATPAM BARU: 
  // Jika belum login ATAU sedang dalam proses daftar (isRegistering), TAHAN DI LUAR!
  if (!user || isRegistering) {
    return (
      <>
        <Toaster position="top-center" />
        {isRegistering 
          ? <Register onGoToLogin={() => setIsRegistering(false)} /> 
          : <Login onGoToRegister={() => setIsRegistering(true)} />
        }
      </>
    );
  }

  // 🚀 JIKA SUDAH LOGIN & TIDAK SEDANG DAFTAR, MASUK KE TERMINAL
  return (
    <>
      <Toaster position="top-center" />
      <MainApp />
    </>
  );
};

export default App;
