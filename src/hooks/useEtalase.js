import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, serverTimestamp, increment, push } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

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

  useEffect(() => {
    const unsub = onValue(ref(database, getTenantPath('MasterData_Barang')), (s) => {
      if (s.exists()) {
        const data = Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }));
        setItems(data);
      } else setItems([]);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleQuickAdjust = async () => {
    if (!selectedItem || !adjustQty) return;
    setIsProcessing(true);
    try {
      const tgl = serverTimestamp();
      const updates = {};
      const diff = Number(adjustQty);

      updates[getTenantPath(`MasterData_Barang/${selectedItem.id}/stokToko`)] = increment(diff);

      const ledgerKey = push(ref(database, getTenantPath('Stock_Ledger'))).key;
      updates[getTenantPath(`Stock_Ledger/${ledgerKey}`)] = {
        barangId: selectedItem.id, sku: selectedItem.sku, nama: selectedItem.nama,
        tipe: 'ADJUSTMENT_ETALASE', qty: diff, keterangan: adjustReason, tanggal: tgl
      };

      await update(ref(database), updates);
      setSelectedItem(null);
      setAdjustQty('');
      alert("RAK BERHASIL DIPERBARUI!");
    } catch (e) { alert(e.message); }
    finally { setIsProcessing(false); }
  };

  return {
    items, searchTerm, setSearchTerm, loading,
    isReceiverOpen, setIsReceiverOpen,
    selectedItem, setSelectedItem, adjustQty, setAdjustQty, adjustReason, setAdjustReason,
    isProcessing, handleQuickAdjust
  };
};
