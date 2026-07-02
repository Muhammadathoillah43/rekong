import { useState, useEffect } from 'react';
import { database, auth } from '../firebaseConfig';
import { ref, onValue, push, serverTimestamp, update } from 'firebase/database';
export const useOpex = () => {
  const [requests, setRequests] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  useEffect(() => {
    const opexRef = ref(database, 'Finance/Opex');
    return onValue(opexRef, (snapshot) => {
      const data = snapshot.val() || {};
      setRequests(Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse());
    }, (error) => {
      alert("Gagal memuat data operasional: " + error.message);
    });
  }, []);
  const submitRequest = async (nominal, keperluan, kategori) => {
    setIsProcessing(true);
    const newRef = push(ref(database, 'Finance/Opex'));
    try {
      await update(ref(database), {
        [`Finance/Opex/${newRef.key}`]: { nominal: Number(nominal), keperluan: keperluan.toUpperCase(), kategori, status: 'PENDING', requestedBy: auth.currentUser?.displayName || 'STAFF', tanggal: serverTimestamp() }
      });
      setIsProcessing(false); return true;
    } catch (err) { alert(err.message); setIsProcessing(false); return false; }
  };
  const approveRequest = async (id, status) => {
    try { await update(ref(database, `Finance/Opex/${id}`), { status }); return true; } 
    catch (err) { alert(err.message); return false; }
  };
  return { requests, submitRequest, approveRequest, isProcessing };
};
