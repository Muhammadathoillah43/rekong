import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useSettings = () => {
  const [settings, setSettings] = useState({
    identity: {
      name: "NAMA PERUSAHAAN ANDA",
      slogan: "SLOGAN PERUSAHAAN",
      address: "ALAMAT LENGKAP TOKO",
      phone: "0812-XXXX-XXXX",
      footerNote: "Terima kasih telah berlangganan.",
      paymentInfo: "BCA: 12345678 a/n PEMILIK"
    },
    divisions: ["KASIR", "SALES", "ADMIN", "GUDANG", "FINANCE"],
    permissions: {},
    config: { strictMode: false }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onValue(ref(database, getTenantPath('Company_Settings')), (s) => {
      if (s.exists()) {
        const data = s.val();
        setSettings(prev => ({
          ...prev,
          ...data,
          identity: { ...prev.identity, ...data.identity }
        }));
      }
      setLoading(false);
    }, (error) => {
      alert("Gagal memuat pengaturan: " + error.message);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const saveSettings = async (newData) => {
    try {
      await update(ref(database, getTenantPath('Company_Settings')), newData);
      alert("OTORISASI BERHASIL! Konsep Invoice Anda telah diperbarui.");
    } catch (e) { alert("Gagal menyimpan: " + e.message); }
  };

  return { settings, setSettings, saveSettings, loading };
};
