import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, remove, serverTimestamp } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const usePromo = () => {
  const [promos, setPromos] = useState([]);
  const [barangList, setBarangList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;

    //  JALUR V8: DATABASE PRODUK (Untuk Target Promo)
    const unsubBarang = onValue(ref(database, `Workspaces/${companyCode}/Data/Products`), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
    }, (error) => {
      toast.error("Gagal memuat data produk: " + error.message);
    });

    //  JALUR V8: DATABASE PROMO
    const unsubPromo = onValue(ref(database, `Workspaces/${companyCode}/Data/Promos`), (s) => {
      if (s.exists()) {
        const data = Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }));
        setPromos(data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
      } else setPromos([]);
      setLoading(false);
    }, (error) => {
      toast.error("Gagal memuat data promo: " + error.message);
      setLoading(false);
    });

    return () => { unsubBarang(); unsubPromo(); };
  }, [companyCode]);

  const savePromo = async (formData) => {
    const loadId = toast.loading("Sinkronisasi Aturan Promo...");
    setIsProcessing(true);
    try {
      const id = formData.id || `PROMO-${Date.now()}`;
      const payload = {
        ...formData, id,
        namaPromo: (formData.namaPromo || '').toUpperCase(),
        status: formData.status || 'AKTIF',
        updatedAt: serverTimestamp(),
        syaratQty: Number(formData.syaratQty) || 1,
        rewardValue: Number(formData.rewardValue) || 0
      };
      if (!formData.id) payload.createdAt = serverTimestamp();

      await update(ref(database, `Workspaces/${companyCode}/Data/Promos/${id}`), payload);
      toast.success("MESIN PROMO BERHASIL DITANAM!", { id: loadId });
      setIsFormOpen(false);
      setSelectedPromo(null);
    } catch (e) { toast.error(e.message, { id: loadId }); } 
    finally { setIsProcessing(false); }
  };

  const togglePromoStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'AKTIF' ? 'NONAKTIF' : 'AKTIF';
    try {
      await update(ref(database, `Workspaces/${companyCode}/Data/Promos/${id}`), { status: newStatus });
      toast.success(`Promo ${newStatus}`);
    } catch (e) { toast.error(e.message); }
  };

  const deletePromo = async (id) => {
    if (!window.confirm("Hapus Promo ini selamanya?")) return;
    try {
      await remove(ref(database, `Workspaces/${companyCode}/Data/Promos/${id}`));
      toast.success("Promo Dihapus");
    } catch (e) { toast.error(e.message); }
  };

  return {
    promos, barangList, searchTerm, setSearchTerm, loading,
    isFormOpen, setIsFormOpen, selectedPromo, setSelectedPromo,
    isProcessing, savePromo, togglePromoStatus, deletePromo
  };
};
