import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, onValue } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const useOpname = () => {
  const [viewMode, setViewMode] = useState('DRAFTING');
  const [activeTab, setActiveTab] = useState('PICKER'); 
  const [barangList, setBarangList] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [locationMode, setLocationMode] = useState('GUDANG'); 
  const [searchPicker, setSearchPicker] = useState('');
  const [cart, setCart] = useState([]);
  const [auditorName, setAuditorName] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;

    // 🚀 JALUR V8: DATABASE PRODUK
    const unsubBarang = onValue(ref(database, `Workspaces/${companyCode}/Data/Products`), (snapshot) => {
      if (snapshot.exists()) {
        setBarangList(Object.keys(snapshot.val()).map(key => ({ id: key, ...snapshot.val()[key] })));
      } else setBarangList([]);
    }, (error) => {
      toast.error("Gagal memuat data produk: " + error.message);
    });

    // 🚀 JALUR V8: RIWAYAT AUDIT
    const unsubHistory = onValue(ref(database, `Workspaces/${companyCode}/Data/Opname_History`), (snapshot) => {
      if (snapshot.exists()) {
        setHistoryData(Object.values(snapshot.val()).sort((a, b) => (b.waktu || 0) - (a.waktu || 0)));
      } else setHistoryData([]);
    }, (error) => {
      toast.error("Gagal memuat riwayat opname: " + error.message);
    });

    return () => { unsubBarang(); unsubHistory(); };
  }, [companyCode]);

  useEffect(() => { setCart([]); }, [locationMode]);

  const addToCart = (item) => {
    const isAdded = cart.find(x => x.id === item.id);
    if (isAdded) return setCart(cart.filter(x => x.id !== item.id));
    
    const stokSistem = locationMode === 'GUDANG' ? (Number(item.stokGudang) || 0) : (Number(item.stokToko) || 0);
    setCart([...cart, { ...item, stokSistem, stokFisik: '', reason: '' }]);
  };

  const handleExecute = async () => {
    if (isProcessing || cart.length === 0) return toast.error("Keranjang audit kosong!");
    if (!auditorName.trim()) return toast.error("Nama Auditor wajib diisi!");

    for (let item of cart) {
        if (item.stokFisik === '') return toast.error(`Fisik ${item.nama} belum diisi!`);
        if (Number(item.stokFisik) !== item.stokSistem && !item.reason) return toast.error(`Selisih pada ${item.nama} butuh alasan!`);
    }

    const loadId = toast.loading("Sinkronisasi Brankas...");
    setIsProcessing(true);
    try {
      const opnameId = `OPN-${Date.now()}`;
      const updates = {};

      updates[`Workspaces/${companyCode}/Data/Opname_History/${opnameId}`] = {
        opnameId, auditor: auditorName.toUpperCase(), lokasi: locationMode,
        items: cart, waktu: serverTimestamp()
      };

      cart.forEach(item => {
        const fisik = Number(item.stokFisik);
        const selisih = fisik - item.stokSistem;

        if (selisih !== 0) {
           const field = locationMode === 'GUDANG' ? 'stokGudang' : 'stokToko';
           updates[`Workspaces/${companyCode}/Data/Products/${item.id}/${field}`] = fisik;

           const ledgerKey = push(ref(database, `Workspaces/${companyCode}/Data/Stock_Ledger`)).key;
           updates[`Workspaces/${companyCode}/Data/Stock_Ledger/${ledgerKey}`] = {
              transaksiId: opnameId, barangId: item.id, sku: item.sku, nama: item.nama,
              tipe: selisih > 0 ? 'ADJUSTMENT_PLUS' : 'ADJUSTMENT_MINUS', 
              qty: Math.abs(selisih), keterangan: `OPNAME ${locationMode}: ${item.reason}`, tanggal: serverTimestamp()
           };
        }
      });

      await update(ref(database), updates);
      toast.success("AUDIT SELESAI & STOK DISEALAHKAN!", { id: loadId });
      setCart([]); setAuditorName(''); setViewMode('HISTORY');
    } catch (e) { toast.error(e.message, { id: loadId }); } 
    finally { setIsProcessing(false); }
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, locationMode, setLocationMode,
    barangList, historyData, isProcessing, searchPicker, setSearchPicker,
    cart, setCart, auditorName, setAuditorName, showPreview, setShowPreview, previewData,
    addToCart, handleExecute, openBAST: (d) => { setPreviewData(d); setShowPreview(true); }
  };
};
