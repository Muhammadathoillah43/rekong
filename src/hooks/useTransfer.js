import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, push, serverTimestamp, increment } from 'firebase/database';
import { toast } from 'react-hot-toast'; // 👈 1. Tambahkan Toast Sultan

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

  // 🚀 2. RADAR IDENTITAS PERUSAHAAN
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;

    // 🚀 3. SINKRONISASI KE BRANKAS BARU (MULTI-TENANT V8)
    const unsubBarang = onValue(ref(database, `Workspaces/${companyCode}/Data/Products`), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setBarangList([]);
    }, (error) => {
      toast.error("Gagal memuat data produk: " + error.message);
    });

    const unsubHistory = onValue(ref(database, `Workspaces/${companyCode}/Data/History_Transfer`), (s) => {
      if (s.exists()) setHistoryData(Object.values(s.val()).sort((a, b) => b.waktu - a.waktu));
      else setHistoryData([]);
    }, (error) => {
      toast.error("Gagal memuat riwayat transfer: " + error.message);
    });

    return () => { unsubBarang(); unsubHistory(); };
  }, [companyCode]);

  const addToCart = (item) => {
    if (cart.find(x => x.id === item.id)) {
      return toast.error("Aset sudah ada di keranjang transfer!");
    }
    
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
    
    toast.success(`${item.nama} siap ditransfer!`);
  };

  const handleAuthorize = async (action) => {
    if (cart.length === 0) return toast.error("Keranjang transfer kosong!");
    if (transferMode === 'CABANG' && !tujuanCabang) return toast.error("Tujuan Cabang wajib diisi!");
    if (!companyCode) return toast.error("Sesi tidak valid! Silakan Relogin.");
    
    setIsProcessing(true);
    const loadId = toast.loading(`Memproses ${transferMode === 'ETALASE' ? 'Pecah Barang' : 'Surat Jalan'}...`);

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

         // 🚀 4. KURANGI STOK GUDANG PUSAT
         updates[`Workspaces/${companyCode}/Data/Products/${c.id}/stokGudang`] = increment(-qtyPcs);

         if (transferMode === 'ETALASE') {
            // 🚀 5. TAMBAH STOK ETALASE & UPDATE HARGA ECERAN BARU
            updates[`Workspaces/${companyCode}/Data/Products/${c.id}/stokToko`] = increment(qtyPcs);
            updates[`Workspaces/${companyCode}/Data/Products/${c.id}/hargaJual`] = Number(c.hargaJualEceranInput);
         }

         // 🚀 6. CATAT KE BUKU BESAR (STOCK LEDGER)
         const ledgerKey = push(ref(database, `Workspaces/${companyCode}/Data/Stock_Ledger`)).key;
         updates[`Workspaces/${companyCode}/Data/Stock_Ledger/${ledgerKey}`] = { 
            transaksiId: generatedId, 
            barangId: c.id, 
            sku: c.sku, 
            nama: c.nama, 
            tipe: transferMode === 'ETALASE' ? 'MUTASI_ETALASE' : 'TRANSFER_CABANG', 
            qtyKeluar: qtyPcs, 
            tanggal: tgl 
         };
      });

      // Catat di History Transfer
      updates[`Workspaces/${companyCode}/Data/History_Transfer/${generatedId}`] = payloadData;
      
      await update(ref(database), updates);

      toast.success(`PROSES ${transferMode === 'ETALASE' ? 'PECAH BARANG' : 'SURAT JALAN'} BERHASIL!`, { id: loadId, icon: '🚛' });

      if (action === 'print') {
         setPreviewData({ ...payloadData, waktu: new Date().toISOString() });
         setShowPreview(true);
      }

      setCart([]); setTujuanCabang(''); setNamaKurir(''); setPlatNomor('');
      setActiveTab('PICKER');
    } catch (e) { 
      toast.error("System Error: " + e.message, { id: loadId }); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, transferMode, setTransferMode,
    barangList, historyData, searchPicker, setSearchPicker, historySearch, setHistorySearch,
    cart, setCart, tujuanCabang, setTujuanCabang, namaKurir, setNamaKurir, platNomor, setPlatNomor,
    isProcessing, showPreview, setShowPreview, previewData, setPreviewData,
    addToCart, handleAuthorize
  };
};
