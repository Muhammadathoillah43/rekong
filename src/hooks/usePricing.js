import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const usePricing = () => {
  const [barangList, setBarangList] = useState([]);
  const [search, setSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;
    const unsub = onValue(ref(database, `Workspaces/${companyCode}/Data/Products`), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setBarangList([]);
    }, (error) => {
      toast.error("Gagal memuat data produk: " + error.message);
    });
    return () => unsub();
  }, [companyCode]);

  const updatePriceStrategy = async (productId, payload) => {
    setIsProcessing(true);
    try {
      await update(ref(database, `Workspaces/${companyCode}/Data/Products/${productId}`), payload);
      toast.success("Strategi Harga Diperbarui!", { icon: '💰' });
    } catch (e) {
      toast.error("Gagal update: " + e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return { barangList, search, setSearch, updatePriceStrategy, isProcessing };
};
