import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, push, serverTimestamp, update } from 'firebase/database';
export const useCapital = () => {
  const [capitalHistory, setCapitalHistory] = useState([]);
  const [totalCapital, setTotalCapital] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  useEffect(() => {
    const capitalRef = ref(database, 'Finance/Capital');
    return onValue(capitalRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map(key => ({ id: key, ...data[key] }));
        setCapitalHistory(list.reverse());
        const total = list.reduce((sum, item) => sum + (Number(item.nominal) || 0), 0);
        setTotalCapital(total);
      } else {
        setCapitalHistory([]);
        setTotalCapital(0);
      }
    }, (error) => {
      alert("Gagal memuat data modal: " + error.message);
    });
  }, []);
  const injectCapital = async (amount, source) => {
    if (!amount || amount <= 0) return alert("Nominal tidak valid!");
    setIsProcessing(true);
    const cleanAmount = Number(amount);
    const newRef = push(ref(database, 'Finance/Capital'));
    const updates = {};
    updates[`Finance/Capital/${newRef.key}`] = { nominal: cleanAmount, sumber: source.toUpperCase(), tanggal: serverTimestamp() };
    updates['Finance/BalanceSheet/Equity'] = (totalCapital + cleanAmount);
    try { await update(ref(database), updates); setIsProcessing(false); return true; } 
    catch (err) { alert("Error: " + err.message); setIsProcessing(false); return false; }
  };
  return { capitalHistory, totalCapital, isProcessing, injectCapital };
};
