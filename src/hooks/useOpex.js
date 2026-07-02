import { useState, useEffect } from 'react';
import { database, auth } from '../firebaseConfig';
import { ref, onValue, push, serverTimestamp, update } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useOpex = () => {
  const [requests, setRequests] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;
    const opexRef = ref(database, getTenantPath('Finance/Opex'));
    return onValue(opexRef, (snapshot) => {
      const data = snapshot.val() || {};
      setRequests(Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse());
    });
  }, [companyCode]);

  const submitRequest = async (nominal, keperluan, kategori) => {
    if (!companyCode) return false;
    setIsProcessing(true);
    const opexPath = getTenantPath('Finance/Opex');
    const newRef = push(ref(database, opexPath));
    try {
      await update(ref(database), {
        [`${opexPath}/${newRef.key}`]: { nominal: Number(nominal), keperluan: keperluan.toUpperCase(), kategori, status: 'PENDING', requestedBy: auth.currentUser?.displayName || 'STAFF', tanggal: serverTimestamp() }
      });
      setIsProcessing(false); return true;
    } catch (err) { alert(err.message); setIsProcessing(false); return false; }
  };

  const approveRequest = async (id, status) => {
    try { await update(ref(database, getTenantPath(`Finance/Opex/${id}`)), { status }); return true; } 
    catch (err) { alert(err.message); return false; }
  };
  return { requests, submitRequest, approveRequest, isProcessing };
};
