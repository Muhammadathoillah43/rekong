import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, serverTimestamp, increment, push } from 'firebase/database';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const useEtalase = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isReceiverOpen, setIsReceiverOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('KOREKSI'); 
  const [isProcessing, setIsProcessing] = useState(false);

  const companyCode = useCompanyCode();
  const { data: items, loading } = useFirebaseList(workspacePath('Products'));

  const handleQuickAdjust = async () => {
    if (!selectedItem || !adjustQty) return;
    if (!companyCode) return;

    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: "Memperbarui Rak Etalase...",
      successMsg: "RAK BERHASIL DIPERBARUI!",
      successIcon: '🛒',
      fn: async () => {
        const tgl = serverTimestamp();
        const updates = {};
        const diff = Number(adjustQty);

        updates[`Workspaces/${companyCode}/Data/Products/${selectedItem.id}/stokToko`] = increment(diff);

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
      },
    });
  };

  return {
    items, searchTerm, setSearchTerm, loading,
    isReceiverOpen, setIsReceiverOpen,
    selectedItem, setSelectedItem, adjustQty, setAdjustQty, adjustReason, setAdjustReason,
    isProcessing, handleQuickAdjust
  };
};
