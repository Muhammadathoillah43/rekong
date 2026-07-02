import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update } from 'firebase/database';
import { toast } from 'react-hot-toast';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';

export const usePricing = () => {
  const [search, setSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const companyCode = useCompanyCode();
  const { data: barangList } = useFirebaseList(workspacePath('Products'));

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
