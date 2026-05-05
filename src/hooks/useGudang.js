import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, remove, onValue } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useGudang = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInboundOpen, setIsInboundOpen] = useState(false);
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState({});

  // 🔐 Pengecekan Hak Akses (Role)
  const userRole = localStorage.getItem('userRole') || 'OWNER';
  const canUseInbound = userRole === 'OWNER' || userRole === 'ADMIN_GUDANG';
  const canUseDraft = userRole === 'OWNER' || userRole === 'ADMIN_GUDANG';

  useEffect(() => {
    // 📡 Menarik Data Barang dari Gudang Utama (Vault)
    const unsubBarang = onValue(ref(database, getTenantPath('MasterData_Barang')), (snapshot) => {
      if (snapshot.exists()) {
        setItems(Object.keys(snapshot.val()).map(key => ({ id: key, ...snapshot.val()[key] })));
      } else {
        setItems([]);
      }
      setLoading(false);
    });

    // 📡 Menarik Data Metadata (Kategori, Merek, dll)
    const unsubMeta = onValue(ref(database, 'Master_Metadata'), (snapshot) => {
      if (snapshot.exists()) {
        setMetadata(snapshot.val());
      }
    });

    return () => { unsubBarang(); unsubMeta(); };
  }, []);

  // 🧮 Hitung Statistik Audit Mini di Header
  const auditStats = {
    good: items.reduce((acc, item) => acc + (Number(item.stokGudang) || 0), 0),
    bad: 0,
    expired: 0
  };

  // ✏️ Fungsi Edit Nama Barang Cepat (Klik pada teks nama di kartu)
  const handleUpdateNama = async (id, oldName, newName) => {
    if (!newName || newName === oldName) return;
    try {
      await update(ref(database, getTenantPath(`MasterData_Barang/${id}`)), { nama: newName.toUpperCase() });
    } catch (error) {
      alert("Gagal update nama: " + error.message);
    }
  };

  // 🗑️ FUNGSI HAPUS ASET (KHUSUS OWNER) -> Ini yang memicu Ikon Sampah!
  const handleDeleteItem = async (id) => {
    try {
      await remove(ref(database, getTenantPath(`MasterData_Barang/${id}`)));
      alert("Aset berhasil dilenyapkan dari Vault!");
    } catch (error) {
      alert("Gagal menghapus aset: " + error.message);
    }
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
