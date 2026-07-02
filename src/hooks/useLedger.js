import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, serverTimestamp, increment } from 'firebase/database';
import { useFirebaseList, useCompanyCode } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const useLedger = () => {
  const [mode, setMode] = useState('PIUTANG');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const companyCode = useCompanyCode();

  const dataPath = mode === 'PIUTANG' ? 'Customers' : 'Suppliers';
  const { data: records, loading } = useFirebaseList(
    companyCode ? `Workspaces/${companyCode}/Data/${dataPath}` : null,
    { transform: (list) => list.filter(r => (Number(r.totalHutang) || 0) > 0) }
  );

  const processPayment = async (amount) => {
    if (!selectedRecord || amount <= 0) return;

    await withToastAsync({
      setProcessing: () => {},
      loadingMsg: "Sinkronisasi Arus Kas...",
      successMsg: "Saldo Berhasil Diperbarui!",
      fn: async () => {
        const path = mode === 'PIUTANG' ? 'Customers' : 'Suppliers';
        const updates = {};
        const payAmount = Number(amount);

        updates[`Workspaces/${companyCode}/Data/${path}/${selectedRecord.id}/totalHutang`] = increment(-payAmount);
        
        const logId = `LOG-${Date.now()}`;
        updates[`Workspaces/${companyCode}/Data/Ledger_Logs/${logId}`] = {
          type: mode,
          targetId: selectedRecord.id,
          targetNama: selectedRecord.nama,
          amount: payAmount,
          waktu: serverTimestamp()
        };

        await update(ref(database), updates);
        setIsPaymentOpen(false);
        setSelectedRecord(null);
      },
    });
  };

  const filteredRecords = records.filter(r => 
    (r.nama || '').toUpperCase().includes(searchTerm.toUpperCase())
  );

  return { mode, setMode, filteredRecords, searchTerm, setSearchTerm, loading, selectedRecord, setSelectedRecord, isPaymentOpen, setIsPaymentOpen, processPayment };
};
