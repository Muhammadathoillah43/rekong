import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useTax = () => {
  const [taxData, setTaxData] = useState({ inputVAT: 0, outputVAT: 0 });
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;

    const procRef = ref(database, getTenantPath('Data/History_Pengadaan'));
    const transRef = ref(database, getTenantPath('Data/History_Transaksi'));

    const unSubProc = onValue(procRef, (snap) => {
      let totalInput = 0;
      snap.forEach((child) => { totalInput += (Number(child.val().totalHarga) || 0) * 0.11; });
      setTaxData(prev => ({ ...prev, inputVAT: totalInput }));
    });

    const unSubTrans = onValue(transRef, (snap) => {
      let totalOutput = 0;
      snap.forEach((child) => { totalOutput += (Number(child.val().total) || 0) * 0.11; });
      setTaxData(prev => ({ ...prev, outputVAT: totalOutput }));
    });

    return () => { unSubProc(); unSubTrans(); };
  }, [companyCode]);

  return taxData;
};
