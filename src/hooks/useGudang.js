import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, remove, onValue } from 'firebase/database';
import { useCompanyCode, useFirebaseList } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const useGudang = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInboundOpen, setIsInboundOpen] = useState(false);
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  
  const [metadata, setMetadata] = useState({});

  const companyCode = useCompanyCode();
  const userRole = localStorage.getItem('userRole') || 'OWNER';
  
  const canUseInbound = userRole === 'OWNER' || userRole === 'ADMIN_GUDANG';
  const canUseDraft = userRole === 'OWNER' || userRole === 'ADMIN_GUDANG';

  const { data: items, loading } = useFirebaseList(
    companyCode ? `Workspaces/${companyCode}/Data/Products` : null,
    { transform: (list) => list.reverse() }
  );

  useEffect(() => {
    if (!companyCode) return;

    const metaRef = ref(database, `Workspaces/${companyCode}/Data/Master_Metadata`);
    const unsubMeta = onValue(metaRef, (snapshot) => {
      if (snapshot.exists()) {
        setMetadata(snapshot.val());
      }
    });

    return () => { unsubMeta(); };
  }, [companyCode]);

  const auditStats = {
    good: items.reduce((acc, item) => acc + (Number(item.stokGudang) || Number(item.stok) || 0), 0),
    bad: 0,
    expired: 0
  };

  const handleUpdateNama = async (id, oldName, newName) => {
    if (!newName || newName === oldName) return;
    
    await withToastAsync({
      setProcessing: () => {},
      loadingMsg: "Memperbarui data aset...",
      successMsg: "Nama aset diperbarui!",
      successIcon: '✅',
      fn: async () => {
        await update(ref(database, `Workspaces/${companyCode}/Data/Products/${id}`), { 
          nama: newName.toUpperCase() 
        });
      },
    });
  };

  const handleDeleteItem = async (id) => {
    await withToastAsync({
      setProcessing: () => {},
      loadingMsg: "Melenyapkan aset dari Vault...",
      successMsg: "Aset berhasil dilenyapkan!",
      successIcon: '💥',
      fn: async () => {
        await remove(ref(database, `Workspaces/${companyCode}/Data/Products/${id}`));
      },
    });
  };

  return {
    items,
    searchTerm, setSearchTerm,
    isModalOpen, setIsModalOpen,
    isInboundOpen, setIsInboundOpen,
    isDraftOpen, setIsDraftOpen,
    loading, metadata,
    userRole, canUseInbound, canUseDraft,
    auditStats,
    handleUpdateNama,
    handleDeleteItem
  };
};
