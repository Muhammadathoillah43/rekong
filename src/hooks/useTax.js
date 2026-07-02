import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue } from 'firebase/database';

export const useTax = () => {
  const [taxData, setTaxData] = useState({ inputVAT: 0, outputVAT: 0 });

  useEffect(() => {
    const procRef = ref(database, 'Procurement');
    const transRef = ref(database, 'Transactions');

    const unSubProc = onValue(procRef, (snap) => {
      let totalInput = 0;
      snap.forEach((child) => { totalInput += (Number(child.val().totalHarga) || 0) * 0.11; });
      setTaxData(prev => ({ ...prev, inputVAT: totalInput }));
    }, (error) => {
      console.error("Gagal memuat data pajak masukan:", error.message);
    });

    const unSubTrans = onValue(transRef, (snap) => {
      let totalOutput = 0;
      snap.forEach((child) => { totalOutput += (Number(child.val().total) || 0) * 0.11; });
      setTaxData(prev => ({ ...prev, outputVAT: totalOutput }));
    }, (error) => {
      console.error("Gagal memuat data pajak keluaran:", error.message);
    });

    return () => { unSubProc(); unSubTrans(); };
  }, []);

  return taxData;
};
