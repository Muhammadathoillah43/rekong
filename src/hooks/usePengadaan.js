import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, push, serverTimestamp, increment } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const usePengadaan = () => {
  const [viewMode, setViewMode] = useState('DRAFTING');
  const [activeTab, setActiveTab] = useState('PICKER');
  const [transactionMode, setTransactionMode] = useState('INBOUND');
  
  const [barangList, setBarangList] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [searchPicker, setSearchPicker] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  
  const [cart, setCart] = useState([]);
  const [supplierName, setSupplierName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  
  const [globalDiscount, setGlobalDiscount] = useState('');
  const [ppnPercent, setPpnPercent] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [amountPaid, setAmountPaid] = useState('');
  const [dueDate, setDueDate] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;
    const unsubBarang = onValue(ref(database, `Workspaces/${companyCode}/Data/Products`), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setBarangList([]);
    }, (error) => {
      toast.error("Gagal memuat data produk: " + error.message);
    });
    const unsubHistory = onValue(ref(database, `Workspaces/${companyCode}/Data/History_Pengadaan`), (s) => {
      if (s.exists()) setHistoryData(Object.values(s.val()).sort((a, b) => b.waktu - a.waktu));
      else setHistoryData([]);
    }, (error) => {
      toast.error("Gagal memuat riwayat pengadaan: " + error.message);
    });
    return () => { unsubBarang(); unsubHistory(); };
  }, [companyCode]);

  const addToCart = (item) => {
    if (cart.find(x => x.id === item.id)) return toast.error("Aset sudah di keranjang!");

    //  HITUNG MULTIPLIER (Isi per Dus)
    let multiplier = 1;
    if (item.tipeUom === '3_LEVEL') {
      multiplier = (Number(item.konversiBesarTengah) || 1) * (Number(item.konversiTengahKecil) || 1);
    } else {
      multiplier = Number(item.konversiBesarKecil || item.konversi) || 1;
    }

    setCart([...cart, { 
       ...item, 
       qtyInput: '', 
       multiplier: multiplier, //  Simpan multiplier di item keranjang
       hargaBeliKotorInput: item.lastHpp ? (item.lastHpp * multiplier) : '', // Default harga per Dus
       totalTagihanInput: 0, 
       hargaJualGrosirInput: item.hargaJualGrosir || '', 
       diskonPersen: '' 
    }]);
    toast.success(`${item.nama} masuk antrean.`);
  };

  const calculateTotals = () => {
    let totalGross = 0;
    cart.forEach(item => {
      const q = Number(item.qtyInput) || 0;
      const d = Number(item.diskonPersen) || 0;
      const hKotor = Number(item.hargaBeliKotorInput) || 0;
      
      // Harga Dus Net = Harga Dus Kotor - Diskon
      const hargaDusNet = hKotor - (hKotor * (d / 100));
      totalGross += hargaDusNet * q;
    });

    const discGlobalNominal = totalGross * ((Number(globalDiscount)||0) / 100);
    const dpp = totalGross - discGlobalNominal;
    const ppnNominal = dpp * ((Number(ppnPercent)||0) / 100);
    const grandTotal = dpp + ppnNominal;

    return { totalGross, discGlobalNominal, dpp, ppnNominal, grandTotal };
  };

  const handleAuthorize = async (action) => {
    if (cart.length === 0 || !supplierName) return toast.error("Data belum lengkap!");
    const totals = calculateTotals();
    setIsProcessing(true);
    const loadId = toast.loading("Mengesahkan Supply...");

    try {
      const tgl = serverTimestamp();
      const updates = {};
      const generatedId = transactionMode === 'INBOUND' ? `RCV-${Date.now()}` : `PO-${Date.now()}`;
      
      const processedCart = cart.map(c => {
         const q = Number(c.qtyInput) || 0;
         const d = Number(c.diskonPersen) || 0;
         const hKotor = Number(c.hargaBeliKotorInput) || 0;
         
         const hargaDusNet = hKotor - (hKotor * (d / 100));
         const hppPerPcs = hargaDusNet / c.multiplier; //  HPP WAJIB PER PCS

         if (transactionMode === 'INBOUND') {
            const totalPcsBaru = q * c.multiplier; //  KONVERSI DUS KE PCS

            // 1. INJEKSI STOK GUDANG (TOTAL PCS)
            updates[`Workspaces/${companyCode}/Data/Products/${c.id}/stokGudang`] = increment(totalPcsBaru);
            
            // 2. UPDATE HPP PER PCS (Agar sinkron ke POS)
            updates[`Workspaces/${companyCode}/Data/Products/${c.id}/lastHpp`] = hppPerPcs;
            
            // 3. UPDATE HARGA JUAL GROSIR (JIKA DIISI)
            if (c.hargaJualGrosirInput) {
               updates[`Workspaces/${companyCode}/Data/Products/${c.id}/hargaJualGrosir`] = Number(c.hargaJualGrosirInput);
            }

            // 4. CATAT LEDGER STOK
            const ledgerKey = push(ref(database, `Workspaces/${companyCode}/Data/Stock_Ledger`)).key;
            updates[`Workspaces/${companyCode}/Data/Stock_Ledger/${ledgerKey}`] = { 
               transaksiId: generatedId, barangId: c.id, sku: c.sku, nama: c.nama, 
               tipe: 'INBOUND_PENGADAAN', qty: totalPcsBaru, tanggal: tgl 
            };
         }
         return { ...c, hppSatuanPcs: hppPerPcs, totalTagihanBaris: hargaDusNet * q };
      });

      // 5. FINANCE & HISTORY
      const payloadData = {
         notaId: generatedId, supplier: supplierName.toUpperCase(), faktur: invoiceNumber.toUpperCase(),
         tipe: transactionMode, items: processedCart, totals, 
         payment: { method: paymentMethod, paid: Number(amountPaid)||0, dueDate: dueDate||'-' },
         waktu: tgl, status: transactionMode === 'INBOUND' ? 'COMPLETED' : 'DRAFT_PO'
      };

      if (transactionMode === 'INBOUND') {
         const finKey = push(ref(database, `Workspaces/${companyCode}/Data/Finance_Ledger`)).key;
         updates[`Workspaces/${companyCode}/Data/Finance_Ledger/${finKey}`] = { 
            transaksiId: generatedId, kategori: 'PENGELUARAN_PENGADAAN', 
            nominal: totals.grandTotal, pihakTerkait: supplierName.toUpperCase(), 
            keterangan: `Beli Stok: ${invoiceNumber}`, tanggal: tgl 
         };
      }

      updates[`Workspaces/${companyCode}/Data/History_Pengadaan/${generatedId}`] = payloadData;
      
      await update(ref(database), updates);
      toast.success("SUPPLY BERHASIL MASUK VAULT!", { id: loadId });

      if (action === 'print') {
         setPreviewData({ ...payloadData, waktu: new Date().toISOString() });
         setShowPreview(true); 
      }

      setCart([]); setSupplierName(''); setInvoiceNumber(''); setAmountPaid('');
      setActiveTab('PICKER');
    } catch (e) { toast.error(e.message, { id: loadId }); } 
    finally { setIsProcessing(false); }
  };

  const openFaktur = (data) => { setPreviewData(data); setShowPreview(true); };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, transactionMode, setTransactionMode,
    barangList, historyData, searchPicker, setSearchPicker, historySearch, setHistorySearch,
    cart, setCart, supplierName, setSupplierName, invoiceNumber, setInvoiceNumber,
    globalDiscount, setGlobalDiscount, ppnPercent, setPpnPercent, paymentMethod, setPaymentMethod, amountPaid, setAmountPaid, dueDate, setDueDate,
    isProcessing, showPreview, setShowPreview, previewData, setPreviewData,
    addToCart, calculateTotals, handleAuthorize, openFaktur
  };
};
