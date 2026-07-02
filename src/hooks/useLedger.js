import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, serverTimestamp, increment } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const useLedger = () => {
  const [mode, setMode] = useState('PIUTANG'); // PIUTANG vs HUTANG
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;
    setLoading(true);

    // 🚀 JALUR V8: Piutang ambil dari Customers, Hutang ambil dari Suppliers
    const path = mode === 'PIUTANG' ? 'Customers' : 'Suppliers';
    const dbRef = ref(database, `Workspaces/${companyCode}/Data/${path}`);

    const unsub = onValue(dbRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const list = Object.keys(data).map(k => ({ id: k, ...data[k] }))
          // Tampilkan hanya yang punya saldo > 0
          .filter(r => (Number(r.totalHutang) || 0) > 0);
        setRecords(list);
      } else setRecords([]);
      setLoading(false);
    }, (error) => {
      toast.error("Gagal memuat data ledger: " + error.message);
      setLoading(false);
    });

    return () => unsub();
  }, [companyCode, mode]);

  const processPayment = async (amount) => {
    if (!selectedRecord || amount <= 0) return;
    const loadId = toast.loading("Sinkronisasi Arus Kas...");
    
    try {
      const path = mode === 'PIUTANG' ? 'Customers' : 'Suppliers';
      const updates = {};
      const payAmount = Number(amount);

      // 🛡️ ATOMIC UPDATE: Kurangi saldo hutang
      updates[`Workspaces/${companyCode}/Data/${path}/${selectedRecord.id}/totalHutang`] = increment(-payAmount);
      
      // 📜 LOGGING: Catat di riwayat Ledger
      const logId = `LOG-${Date.now()}`;
      updates[`Workspaces/${companyCode}/Data/Ledger_Logs/${logId}`] = {
        type: mode,
        targetId: selectedRecord.id,
        targetNama: selectedRecord.nama,
        amount: payAmount,
        waktu: serverTimestamp()
      };

      await update(ref(database), updates);
      toast.success("Saldo Berhasil Diperbarui!", { id: loadId });
      setIsPaymentOpen(false);
      setSelectedRecord(null);
    } catch (e) {
      toast.error(e.message, { id: loadId });
    }
  };

  const filteredRecords = records.filter(r => 
    (r.nama || '').toUpperCase().includes(searchTerm.toUpperCase())
  );

  return { mode, setMode, filteredRecords, searchTerm, setSearchTerm, loading, selectedRecord, setSelectedRecord, isPaymentOpen, setIsPaymentOpen, processPayment };
};
