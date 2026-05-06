import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthContext } from './context/AuthContext';
import MainApp from './MainApp';
import Login from './pages/Login';
import Register from './pages/Register';

const App = () => {
  const { user, loading } = useAuthContext();
  const [isRegistering, setIsRegistering] = useState(false);

  // 1. SATU-SATUNYA TOASTER GLOBAL
  const toasterConfig = (
    <Toaster 
      position="top-center" 
      toastOptions={{ 
        style: { 
          background: '#18181b', 
          color: '#fbbf24', 
          border: '1px solid #27272a', 
          fontSize: '10px', 
          fontWeight: 'bold', 
          borderRadius: '1rem' 
        } 
      }} 
    />
  );

  // 2. LOADING STATE
  if (loading) {
    return (
      <div className="bg-zinc-950 min-h-screen text-amber-500 flex justify-center items-center font-black italic uppercase tracking-widest animate-pulse">
        Initiating Core V8...
      </div>
    );
  }

  // 3. AUTH GATEWAY
  if (!user) {
    return (
      <>
        {toasterConfig}
        {isRegistering 
          ? <Register onGoToLogin={() => setIsRegistering(false)} /> 
          : <Login onGoToRegister={() => setIsRegistering(true)} />
        }
      </>
    );
  }

  // 4. MAIN APPLICATION
  return (
    <>
      {toasterConfig}
      <MainApp />
    </>
  );
};

export default App;
