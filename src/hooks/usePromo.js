import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, remove, serverTimestamp } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const usePromo = () => {
  const [promos, setPromos] = useState([]);
  const [barangList, setBarangList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // 1. Tarik Katalog Barang untuk pilihan Promo
    const unsubBarang = onValue(ref(database, getTenantPath('MasterData_Barang')), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
    });

    // 2. Tarik Daftar Promo
    const unsubPromo = onValue(ref(database, getTenantPath('MasterData_Promo')), (s) => {
      if (s.exists()) {
        const data = Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }));
        setPromos(data.sort((a, b) => b.createdAt - a.createdAt));
      } else setPromos([]);
      setLoading(false);
    });

    return () => { unsubBarang(); unsubPromo(); };
  }, []);

  const savePromo = async (formData) => {
    setIsProcessing(true);
    try {
      const id = formData.id || `PROMO-${Date.now()}`;
      const payload = {
        ...formData, id,
        namaPromo: formData.namaPromo.toUpperCase(),
        status: formData.status || 'AKTIF',
        updatedAt: serverTimestamp(),
      };
      if (!formData.id) payload.createdAt = serverTimestamp();

      await update(ref(database, getTenantPath(`MasterData_Promo/${id}`)), payload);
      setIsFormOpen(false);
      setSelectedPromo(null);
      alert("MESIN PROMO BERHASIL DITANAM!");
    } catch (e) { alert(e.message); } 
    finally { setIsProcessing(false); }
  };

  const togglePromoStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'AKTIF' ? 'NONAKTIF' : 'AKTIF';
    await update(ref(database, getTenantPath(`MasterData_Promo/${id}`)), { status: newStatus });
  };

  const deletePromo = async (id) => {
    if (window.confirm("Yakin ingin menghapus Promo ini selamanya?")) {
      await remove(ref(database, getTenantPath(`MasterData_Promo/${id}`)));
    }
  };

  return {
    promos, barangList, searchTerm, setSearchTerm, loading,
    isFormOpen, setIsFormOpen, selectedPromo, setSelectedPromo,
    isProcessing, savePromo, togglePromoStatus, deletePromo
  };
};
