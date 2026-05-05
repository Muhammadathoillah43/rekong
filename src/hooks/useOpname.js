import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, onValue } from 'firebase/database';

export const useOpname = () => {
  const [viewMode, setViewMode] = useState('DRAFTING');
  const [activeTab, setActiveTab] = useState('PICKER'); 
  const [barangList, setBarangList] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // SOP 3: Location Isolation
  const [locationMode, setLocationMode] = useState('GUDANG'); // 'GUDANG' atau 'ETALASE'
  
  const [searchPicker, setSearchPicker] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [cart, setCart] = useState([]);
  const [auditorName, setAuditorName] = useState('');

  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  useEffect(() => {
    const unsubBarang = onValue(ref(database, 'MasterData_Barang'), (snapshot) => {
      if (snapshot.exists()) {
        setBarangList(Object.keys(snapshot.val()).map(key => ({ id: key, ...snapshot.val()[key] })));
      } else { setBarangList([]); }
    });
    const unsubHistory = onValue(ref(database, 'History_Opname'), (snapshot) => {
      if (snapshot.exists()) {
        setHistoryData(Object.values(snapshot.val()).sort((a, b) => b.waktu - a.waktu));
      } else { setHistoryData([]); }
    });
    return () => { unsubBarang(); unsubHistory(); };
  }, []);

  // Kunci Keamanan: Jika lokasi diubah, keranjang audit dikosongkan agar data tidak bercampur!
  useEffect(() => {
    setCart([]);
  }, [locationMode]);

  const addToCart = (item) => {
    const isAdded = cart.find(x => x.id === item.id);
    if (isAdded) {
      setCart(cart.filter(x => x.id !== item.id)); // Fitur Batal Terpilih
      return;
    }
    // Ambil stok sistem sesuai lokasi yang dipilih
    const stokSistem = locationMode === 'GUDANG' ? (item.stokGudang || 0) : (item.stokToko || 0);
    setCart([...cart, { ...item, stokSistem, stokFisik: '', reason: '' }]);
  };

  const handleExecute = async () => {
    if (isProcessing || cart.length === 0) return alert("Belum ada barang yang diaudit!");
    if (!auditorName.trim()) return alert("Nama Auditor wajib diisi!");

    // VALIDASI SOP 1 & 2
    for (let item of cart) {
        if (item.stokFisik === '') return alert(`Stok fisik untuk ${item.nama} belum diisi!`);
        const varQty = Number(item.stokFisik) - item.stokSistem;
        if (varQty !== 0 && !item.reason) return alert(`Selisih pada ${item.nama} butuh Alasan (Reason Code)!`);
    }

    setIsProcessing(true);
    try {
      const opnameId = `OPN-${Date.now()}`;
      const tgl = serverTimestamp();
      const updates = {};

      updates[`History_Opname/${opnameId}`] = {
        opnameId, auditor: auditorName.toUpperCase(), lokasi: locationMode,
        items: cart, waktu: tgl
      };

      cart.forEach(item => {
        const fisik = Number(item.stokFisik);
        const varQty = fisik - item.stokSistem;

        // Jika ada selisih, timpa stok lama dengan stok fisik hasil audit
        if (varQty !== 0) {
           const targetField = locationMode === 'GUDANG' ? 'stokGudang' : 'stokToko';
           updates[`MasterData_Barang/${item.id}/${targetField}`] = fisik;

           // Catat penyesuaian di Stock Ledger
           const ledgerKey = push(ref(database, 'Stock_Ledger')).key;
           updates[`Stock_Ledger/${ledgerKey}`] = {
              transaksiId: opnameId, barangId: item.id, sku: item.sku, nama: item.nama,
              tipe: varQty > 0 ? 'ADJUSTMENT_PLUS' : 'ADJUSTMENT_MINUS', 
              qty: Math.abs(varQty),
              keterangan: `OPNAME ${locationMode}: ${item.reason}`, tanggal: tgl
           };
        }
      });

      await update(ref(database), updates);
      alert("STOCK OPNAME SELESAI DISIMPAN!");
      
      setCart([]); setAuditorName('');
      setViewMode('HISTORY');
    } catch (e) { alert(e.message); } finally { setIsProcessing(false); }
  };

  const openBAST = (data) => {
    setPreviewData(data);
    setShowPreview(true);
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, locationMode, setLocationMode,
    barangList, historyData, isProcessing, searchPicker, setSearchPicker, historySearch, setHistorySearch,
    cart, setCart, auditorName, setAuditorName, showPreview, setShowPreview, previewData, setPreviewData,
    addToCart, handleExecute, openBAST
  };
};
