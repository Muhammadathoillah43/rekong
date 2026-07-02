import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, increment } from 'firebase/database';
import { toast } from 'react-hot-toast';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';
import { getUomMultiplier } from '../utils/uom';
import { withToastAsync } from '../utils/toast';

export const useTransfer = () => {
  const [viewMode, setViewMode] = useState('DRAFTING'); 
  const [activeTab, setActiveTab] = useState('PICKER'); 
  const [transferMode, setTransferMode] = useState('ETALASE');
  
  const [searchPicker, setSearchPicker] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  
  const [cart, setCart] = useState([]);
  const [tujuanCabang, setTujuanCabang] = useState('');
  const [namaKurir, setNamaKurir] = useState('');
  const [platNomor, setPlatNomor] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const companyCode = useCompanyCode();
  const { data: barangList } = useFirebaseList(workspacePath('Products'));
  const { data: historyData } = useFirebaseList(
    workspacePath('History_Transfer'),
    { transform: (list) => list.sort((a, b) => b.waktu - a.waktu) }
  );

  const addToCart = (item) => {
    if (cart.find(x => x.id === item.id)) {
      return toast.error("Aset sudah ada di keranjang transfer!");
    }
    
    const pengali = getUomMultiplier(item);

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
    
    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: `Memproses ${transferMode === 'ETALASE' ? 'Pecah Barang' : 'Surat Jalan'}...`,
      successMsg: `PROSES ${transferMode === 'ETALASE' ? 'PECAH BARANG' : 'SURAT JALAN'} BERHASIL!`,
      successIcon: '🚛',
      fn: async () => {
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
           const qtyPcs = qtyBesar * c.multiplier;

           updates[`Workspaces/${companyCode}/Data/Products/${c.id}/stokGudang`] = increment(-qtyPcs);

           if (transferMode === 'ETALASE') {
              updates[`Workspaces/${companyCode}/Data/Products/${c.id}/stokToko`] = increment(qtyPcs);
              updates[`Workspaces/${companyCode}/Data/Products/${c.id}/hargaJual`] = Number(c.hargaJualEceranInput);
           }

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

        updates[`Workspaces/${companyCode}/Data/History_Transfer/${generatedId}`] = payloadData;
        
        await update(ref(database), updates);

        if (action === 'print') {
           setPreviewData({ ...payloadData, waktu: new Date().toISOString() });
           setShowPreview(true);
        }

        setCart([]); setTujuanCabang(''); setNamaKurir(''); setPlatNomor('');
        setActiveTab('PICKER');
      },
    });
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, transferMode, setTransferMode,
    barangList, historyData, searchPicker, setSearchPicker, historySearch, setHistorySearch,
    cart, setCart, tujuanCabang, setTujuanCabang, namaKurir, setNamaKurir, platNomor, setPlatNomor,
    isProcessing, showPreview, setShowPreview, previewData, setPreviewData,
    addToCart, handleAuthorize
  };
};
