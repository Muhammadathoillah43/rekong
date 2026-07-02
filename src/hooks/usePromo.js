import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, remove, serverTimestamp } from 'firebase/database';
import { toast } from 'react-hot-toast';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const usePromo = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const companyCode = useCompanyCode();
  const { data: barangList } = useFirebaseList(workspacePath('Products'));
  const { data: promos, loading } = useFirebaseList(
    workspacePath('Promos'),
    { transform: (list) => list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) }
  );

  const savePromo = async (formData) => {
    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: "Sinkronisasi Aturan Promo...",
      successMsg: "MESIN PROMO BERHASIL DITANAM!",
      fn: async () => {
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
        setIsFormOpen(false);
        setSelectedPromo(null);
      },
    });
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
