import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthContext } from './context/AuthContext';
import MainApp from './MainApp';
import Login from './pages/Login';
import Register from './pages/Register';

const App = () => {
  const { user, loading } = useAuthContext();
  const [isRegistering, setIsRegistering] = useState(false);

  if (loading) return (
    <div className="bg-zinc-950 min-h-screen text-amber-500 flex justify-center items-center font-black uppercase tracking-widest animate-pulse">
      Initiating Core V8...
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
