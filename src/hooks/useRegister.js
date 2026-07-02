import { useState } from 'react';
import { auth } from '../firebaseConfig';
import { registerUser, createUserProfile } from '../services/authService'; // 👈 KABEL PENTING
import { toast } from 'react-hot-toast';

export const useRegister = () => {
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [generatedCode, setGeneratedCode] = useState('');

  const executeRegister = async (formData) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Buat Akun Firebase
      const user = await registerUser({ email: formData.email, password: formData.password });
      // 2. Buat Profil & Workspace
      const code = await createUserProfile(user, formData);
      
      setGeneratedCode(code);
      setStep('verify');
      toast.success("Workspace Initiated!");
    } catch (error) {
      setErrorMsg(error.message);
      toast.error("Gagal mendaftarkan perusahaan.");
    } finally {
      setLoading(false);
    }
  };

  const checkVerification = async () => {
    if (!auth.currentUser) {
      toast.error("Sesi login tidak ditemukan. Silakan login ulang.");
      return;
    }
    setLoading(true);
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        setStep('success');
        toast.success("Identity Verified!");
      } else {
        toast.error("Email belum diverifikasi!");
      }
    } catch (error) {
      toast.error("Gagal memverifikasi: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return { step, loading, errorMsg, generatedCode, executeRegister, checkVerification };
};
