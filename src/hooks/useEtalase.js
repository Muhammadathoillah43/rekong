import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, serverTimestamp, increment, push } from 'firebase/database';
import { toast } from 'react-hot-toast'; // 👈 1. Tambahkan Toast Sultan

export const useEtalase = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  
  // State Modal/Bottom Sheet
  const [isReceiverOpen, setIsReceiverOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('KOREKSI'); 
  const [isProcessing, setIsProcessing] = useState(false);

  // 🚀 2. RADAR IDENTITAS PERUSAHAAN
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) {
      setLoading(false);
      return;
    }

    setLoading(true);
    // 🚀 3. TARIK DATA LANGSUNG DARI BRANKAS GUDANG (MULTI-TENANT V8)
    const unsub = onValue(ref(database, `Workspaces/${companyCode}/Data/Products`), (s) => {
      if (s.exists()) {
        const data = Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }));
        setItems(data);
      } else {
        setItems([]);
      }
      setLoading(false);
    }, (error) => {
      toast.error("Gagal memuat data etalase: " + error.message);
      setLoading(false);
    });
    
    return () => unsub();
  }, [companyCode]);

  const handleQuickAdjust = async () => {
    if (!selectedItem || !adjustQty) return;
    if (!companyCode) return toast.error("Sesi Perusahaan tidak valid!");

    setIsProcessing(true);
    const loadId = toast.loading("Memperbarui Rak Etalase...");

    try {
      const tgl = serverTimestamp();
      const updates = {};
      const diff = Number(adjustQty);

      // 🚀 4. INJEKSI UPDATE STOK TOKO/ETALASE
      updates[`Workspaces/${companyCode}/Data/Products/${selectedItem.id}/stokToko`] = increment(diff);

      // 🚀 5. CATAT KE BUKU BESAR (STOCK LEDGER)
      const ledgerKey = push(ref(database, `Workspaces/${companyCode}/Data/Stock_Ledger`)).key;
      updates[`Workspaces/${companyCode}/Data/Stock_Ledger/${ledgerKey}`] = {
        transaksiId: `ADJ-${Date.now()}`,
        barangId: selectedItem.id, 
        sku: selectedItem.sku, 
        nama: selectedItem.nama,
        tipe: 'ADJUSTMENT_ETALASE', 
        qty: diff, 
        keterangan: adjustReason, 
        tanggal: tgl
      };

      await update(ref(database), updates);
      
      setSelectedItem(null);
      setAdjustQty('');
      toast.success("RAK BERHASIL DIPERBARUI!", { id: loadId, icon: '🛒' });
    } catch (e) { 
      toast.error("Gagal: " + e.message, { id: loadId }); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  return {
    items, searchTerm, setSearchTerm, loading,
    isReceiverOpen, setIsReceiverOpen,
    selectedItem, setSelectedItem, adjustQty, setAdjustQty, adjustReason, setAdjustReason,
    isProcessing, handleQuickAdjust
  };
};
