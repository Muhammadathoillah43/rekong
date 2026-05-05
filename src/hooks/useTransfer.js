import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, push, serverTimestamp, increment } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useTransfer = () => {
  const [viewMode, setViewMode] = useState('DRAFTING'); 
  const [activeTab, setActiveTab] = useState('PICKER'); 
  const [transferMode, setTransferMode] = useState('ETALASE'); // ETALASE (Pecah Barang) atau CABANG (Surat Jalan)
  
  const [barangList, setBarangList] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [searchPicker, setSearchPicker] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  
  const [cart, setCart] = useState([]);
  const [tujuanCabang, setTujuanCabang] = useState('');
  const [namaKurir, setNamaKurir] = useState('');
  const [platNomor, setPlatNomor] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  useEffect(() => {
    const unsubBarang = onValue(ref(database, getTenantPath('MasterData_Barang')), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setBarangList([]);
    });
    const unsubHistory = onValue(ref(database, getTenantPath('History_Transfer')), (s) => {
      if (s.exists()) setHistoryData(Object.values(s.val()).sort((a, b) => b.waktu - a.waktu));
      else setHistoryData([]);
    });
    return () => { unsubBarang(); unsubHistory(); };
  }, []);

  const addToCart = (item) => {
    if (cart.find(x => x.id === item.id)) return;
    
    // Cari total konversi dari Satuan Besar ke Pcs (Kecil)
    let pengali = 1;
    if (item.tipeUom === '3_LEVEL') pengali = (Number(item.konversiBesarTengah)||1) * (Number(item.konversiTengahKecil)||1);
    else pengali = Number(item.konversiBesarKecil || item.konversi) || 1;

    setCart([...cart, { 
       ...item, 
       qtyTransferBesar: '', 
       multiplier: pengali,
       hargaJualEceranInput: item.hargaJual || item.lastHpp || '' 
    }]);
  };

  const handleAuthorize = async (action) => {
    if (cart.length === 0) return alert("Keranjang transfer kosong!");
    if (transferMode === 'CABANG' && !tujuanCabang) return alert("Tujuan Cabang wajib diisi!");
    setIsProcessing(true);

    try {
      const tgl = serverTimestamp();
      const updates = {};
      const generatedId = transferMode === 'ETALASE' ? `MUTASI-${Date.now()}` : `SJ-${Date.now()}`;
      
      const payloadData = {
         notaId: generatedId, 
         tipe: transferMode, 
         tujuan: transferMode === 'ETALASE' ? 'ETALASE TOKO' : tujuanCabang.toUpperCase(),
         kurir: namaKurir.toUpperCase() || '-',
         platNomor: platNomor.toUpperCase() || '-',
         items: cart, 
         waktu: tgl, 
         status: 'COMPLETED'
      };

      cart.forEach(c => {
         const qtyBesar = Number(c.qtyTransferBesar) || 0;
         const qtyPcs = qtyBesar * c.multiplier; // Konversi ke PCS

         // 1. Kurangi Stok Gudang (Pusat)
         updates[getTenantPath(`MasterData_Barang/${c.id}/stokGudang`)] = increment(-qtyPcs);

         if (transferMode === 'ETALASE') {
            // 2. Tambah Stok Etalase & Set Harga Jual Eceran
            updates[getTenantPath(`MasterData_Barang/${c.id}/stokToko`)] = increment(qtyPcs);
            updates[getTenantPath(`MasterData_Barang/${c.id}/hargaJual`)] = Number(c.hargaJualEceranInput);
         }

         // 3. Catat di Stock Ledger
         const ledgerKey = push(ref(database, getTenantPath('Stock_Ledger'))).key;
         updates[getTenantPath(`Stock_Ledger/${ledgerKey}`)] = { 
            transaksiId: generatedId, barangId: c.id, sku: c.sku, nama: c.nama, 
            tipe: transferMode === 'ETALASE' ? 'MUTASI_ETALASE' : 'TRANSFER_CABANG', 
            qtyKeluar: qtyPcs, tanggal: tgl 
         };
      });

      // Catat di History Transfer
      updates[getTenantPath(`History_Transfer/${generatedId}`)] = payloadData;
      await update(ref(database), updates);

      if (action === 'print') {
         setPreviewData({ ...payloadData, waktu: new Date().toISOString() });
         setShowPreview(true);
      } else {
         alert(`PROSES ${transferMode === 'ETALASE' ? 'PECAH BARANG' : 'SURAT JALAN'} BERHASIL!`);
      }

      setCart([]); setTujuanCabang(''); setNamaKurir(''); setPlatNomor('');
      setActiveTab('PICKER');
    } catch (e) { alert("System Error: " + e.message); } 
    finally { setIsProcessing(false); }
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, transferMode, setTransferMode,
    barangList, historyData, searchPicker, setSearchPicker, historySearch, setHistorySearch,
    cart, setCart, tujuanCabang, setTujuanCabang, namaKurir, setNamaKurir, platNomor, setPlatNomor,
    isProcessing, showPreview, setShowPreview, previewData, setPreviewData,
    addToCart, handleAuthorize
  };
};
