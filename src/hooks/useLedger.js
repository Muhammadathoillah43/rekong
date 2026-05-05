import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useLedger = (type = 'Piutang') => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalTagihan, setTotalTagihan] = useState(0);

  useEffect(() => {
    const dbRef = ref(database, getTenantPath(`Ledger/${type}`));
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const result = [];
      let total = 0;
      if (snapshot.exists()) {
        Object.entries(snapshot.val()).forEach(([id, val]) => {
          result.push({ id, ...val });
          total += (val.total_tagihan - (val.total_bayar || 0));
        });
      }
      setData(result.reverse());
      setTotalTagihan(total);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [type]);

  return { data, loading, totalTagihan };
};
