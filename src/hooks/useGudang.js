import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, remove, onValue } from 'firebase/database';
import { toast } from 'react-hot-toast'; // 👈 Toast Sultan

export const useGudang = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInboundOpen, setIsInboundOpen] = useState(false);
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState({});

  // 🔐 Identitas Cabang & Pengecekan Hak Akses
  const companyCode = localStorage.getItem('company_code');
  const userRole = localStorage.getItem('userRole') || 'OWNER';
  
  const canUseInbound = userRole === 'OWNER' || userRole === 'ADMIN_GUDANG';
  const canUseDraft = userRole === 'OWNER' || userRole === 'ADMIN_GUDANG';

  useEffect(() => {
    if (!companyCode) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // 📡 Menarik Data Barang dari Gudang Utama (Sesuai Struktur V8 Baru)
    const itemsRef = ref(database, `Workspaces/${companyCode}/Data/Products`);
    
    const unsubBarang = onValue(itemsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        // Ubah jadi Array dan balik urutannya agar yang baru di atas
        const formattedData = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).reverse();
        setItems(formattedData);
      } else {
        setItems([]);
      }
      setLoading(false);
    }, (error) => {
      toast.error("Gagal memuat data gudang: " + error.message);
      setLoading(false);
    });

    // 📡 Menarik Data Metadata (Kategori, Merek, dll)
    const metaRef = ref(database, `Workspaces/${companyCode}/Data/Master_Metadata`);
    const unsubMeta = onValue(metaRef, (snapshot) => {
      if (snapshot.exists()) {
        setMetadata(snapshot.val());
      }
    }, (error) => {
      toast.error("Gagal memuat metadata: " + error.message);
    });

    return () => { unsubBarang(); unsubMeta(); };
  }, [companyCode]);

  // 🧮 Hitung Statistik Audit Mini di Header
  const auditStats = {
    good: items.reduce((acc, item) => acc + (Number(item.stokGudang) || Number(item.stok) || 0), 0),
    bad: 0,
    expired: 0
  };

  // ✏️ Fungsi Edit Nama Barang Cepat
  const handleUpdateNama = async (id, oldName, newName) => {
    if (!newName || newName === oldName) return;
    
    const loadId = toast.loading("Memperbarui data aset...");
    try {
      await update(ref(database, `Workspaces/${companyCode}/Data/Products/${id}`), { 
        nama: newName.toUpperCase() 
      });
      toast.success("Nama aset diperbarui!", { id: loadId, icon: '✅' });
    } catch (error) {
      toast.error("Gagal update nama: " + error.message, { id: loadId });
    }
  };

  // 🗑️ FUNGSI HAPUS ASET (KHUSUS OWNER)
  const handleDeleteItem = async (id) => {
    const loadId = toast.loading("Melenyapkan aset dari Vault...");
    try {
      await remove(ref(database, `Workspaces/${companyCode}/Data/Products/${id}`));
      toast.success("Aset berhasil dilenyapkan!", { id: loadId, icon: '💥' });
    } catch (error) {
      toast.error("Gagal menghapus aset: " + error.message, { id: loadId });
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
