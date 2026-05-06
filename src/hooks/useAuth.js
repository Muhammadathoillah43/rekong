import { useState } from 'react';
import { loginUser } from '../services/authService';
import { toast } from 'react-hot-toast';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null); // 👉 Tambahkan ini

  const login = async (email, password, accessMode) => {
    setLoading(true);
    setErrorMsg(null); // Reset error setiap kali tombol ditekan
    
    const loadId = toast.loading('Memverifikasi identitas...');
    
    try {
      // Validasi Khusus Owner
      if (accessMode === "owner" && !email.includes('@')) {
        throw new Error("kredensial-owner-salah");
      }

      await loginUser(email, password);
      toast.success('Akses Diterima! Masuk ke Terminal...', { id: loadId, icon: '🚀' });
      return { success: true };
    } catch (error) {
      let msg = "Terjadi kesalahan sistem";
      
      if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") msg = "Kredensial tidak valid!";
      else if (error.code === "auth/wrong-password") msg = "Password salah!";
      else if (error.message === "kredensial-owner-salah") msg = "Owner wajib gunakan Email asli!";
      else if (error.code === "auth/too-many-requests") msg = "Terlalu banyak percobaan. Tunggu sebentar.";

      setErrorMsg(msg); // 👉 Simpan pesan untuk Kotak Alert UI
      toast.error(msg, { id: loadId });
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, errorMsg, setErrorMsg }; // 👉 Kirim semuanya ke UI
};
