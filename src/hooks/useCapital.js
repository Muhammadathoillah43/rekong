import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, push, serverTimestamp, update } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useCapital = () => {
  const [capitalHistory, setCapitalHistory] = useState([]);
  const [totalCapital, setTotalCapital] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;
    const capitalRef = ref(database, getTenantPath('Finance/Capital'));
    return onValue(capitalRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map(key => ({ id: key, ...data[key] }));
        setCapitalHistory(list.reverse());
        const total = list.reduce((sum, item) => sum + (Number(item.nominal) || 0), 0);
        setTotalCapital(total);
      }
    });
  }, [companyCode]);

  const injectCapital = async (amount, source) => {
    if (!amount || amount <= 0) return alert("Nominal tidak valid!");
    if (!companyCode) return alert("Sesi tidak valid!");
    setIsProcessing(true);
    const cleanAmount = Number(amount);
    const capitalPath = getTenantPath('Finance/Capital');
    const newRef = push(ref(database, capitalPath));
    const updates = {};
    updates[`${capitalPath}/${newRef.key}`] = { nominal: cleanAmount, sumber: source.toUpperCase(), tanggal: serverTimestamp() };
    updates[getTenantPath('Finance/BalanceSheet/Equity')] = (totalCapital + cleanAmount);
    try { await update(ref(database), updates); setIsProcessing(false); return true; } 
    catch (err) { alert("Error: " + err.message); setIsProcessing(false); return false; }
  };
  return { capitalHistory, totalCapital, isProcessing, injectCapital };
};
