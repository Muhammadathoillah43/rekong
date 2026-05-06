import { useState } from 'react';
import { loginUser } from '../services/authService';
import { toast } from 'react-hot-toast';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null); 

  const login = async (email, password, accessMode) => {
    setLoading(true);
    setErrorMsg(null); 
    
    const loadId = toast.loading('Memverifikasi Otoritas...');
    
    try {
      //  VALIDASI: Owner/Staf Wajib Email Asli
      if (!email.includes('@')) {
        throw new Error("format-email-salah");
      }

      await loginUser(email, password);
      toast.success('Akses Diterima!', { id: loadId, icon: '' });
      return { success: true };
    } catch (error) {
      let msg = "Kegagalan enkripsi login";
      if (error.code === "auth/invalid-credential") msg = "Email atau Password salah!";
      else if (error.message === "format-email-salah") msg = "Wajib gunakan Email Gmail asli!";
      else if (error.code === "auth/too-many-requests") msg = "Terlalu banyak percobaan. Tunggu sebentar.";

      setErrorMsg(msg); 
      toast.error(msg, { id: loadId });
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, errorMsg, setErrorMsg };
};
