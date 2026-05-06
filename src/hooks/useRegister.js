import { useState } from 'react';
import { registerUser, createUserProfile } from '../services/authService';
import { toast } from 'react-hot-toast';

export const useRegister = () => {
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);

  const checkVerification = async (auth) => {
    if (loading) return;
    setLoading(true);
    const loadId = toast.loading('Sinkronisasi identitas...');
    
    try {
      const user = auth.currentUser;
      await user.reload();

      if (user.emailVerified) {
        const saved = JSON.parse(localStorage.getItem('registerData') || '{}');
        await createUserProfile(user, saved);
        localStorage.removeItem('registerData');
        
        toast.success('Sistem Aktif! Selamat Datang CEO.', { id: loadId, icon: '' });
        //  REDIRECT OTOMATIS: AuthContext akan mendeteksi perubahan data dan memindahkan layar
      } else {
        toast.error("Email belum diverifikasi!", { id: loadId });
      }
    } catch (error) {
      toast.error(error.message, { id: loadId });
    } finally {
      setLoading(false);
    }
  };

  return { step, setStep, loading, executeRegister: async (d) => { /* tetap sama */ }, checkVerification };
};
