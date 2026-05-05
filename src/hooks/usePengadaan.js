import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, push, serverTimestamp, increment } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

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

  useEffect(() => {
    const unsubBarang = onValue(ref(database, getTenantPath('MasterData_Barang')), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setBarangList([]);
    });
    const unsubHistory = onValue(ref(database, getTenantPath('History_Pengadaan')), (s) => {
      if (s.exists()) setHistoryData(Object.values(s.val()).sort((a, b) => b.waktu - a.waktu));
      else setHistoryData([]);
    });
    return () => { unsubBarang(); unsubHistory(); };
  }, []);

  const addToCart = (item) => {
    if (cart.find(x => x.id === item.id)) return;
    setCart([...cart, { 
       ...item, 
       qtyInput: '', 
       hargaBeliKotorInput: item.lastHpp || '', // 🚀 Harga Pricelist Sebelum Diskon
       totalTagihanInput: transactionMode === 'PO' ? (item.lastHpp || 0) : '', 
       hargaJualGrosirInput: item.hargaJualGrosir || item.lastHpp || '', 
       diskonPersen: '' // 🚀 Diskon Spesifik per Barang
    }]);
  };

  const calculateTotals = () => {
    let totalGross = 0; let totalLabaKotor = 0;

    cart.forEach(item => {
      const q = Number(item.qtyInput) || 0;
      const d = Number(item.diskonPersen) || 0;
      
      if (transactionMode === 'INBOUND') {
         // HARGA KOTOR - DISKON = HPP BERSIH
         const hKotor = Number(item.hargaBeliKotorInput) || 0;
         const hppSatuan = hKotor - (hKotor * (d / 100)); 
         const tagihan = hppSatuan * q;
         
         totalGross += tagihan;
         const jualGrosir = Number(item.hargaJualGrosirInput) || 0;
         totalLabaKotor += (jualGrosir - hppSatuan) * q;
      } else {
         // PO MODE
         const estHpp = Number(item.totalTagihanInput) || 0;
         const rowGross = q * estHpp;
         totalGross += rowGross - (rowGross * (d / 100));
      }
    });

    const discGlobalNominal = totalGross * ((Number(globalDiscount)||0) / 100);
    const dpp = totalGross - discGlobalNominal;
    const ppnNominal = dpp * ((Number(ppnPercent)||0) / 100);
    const grandTotal = dpp + ppnNominal;

    return { totalGross, discGlobalNominal, dpp, ppnNominal, grandTotal, totalLabaKotor };
  };

  const handleAuthorize = async (action) => {
    if (cart.length === 0 || !supplierName) return alert("Keranjang kosong atau Supplier belum diisi!");
    const totals = calculateTotals();
    setIsProcessing(true);

    try {
      const tgl = serverTimestamp();
      const updates = {};
      const generatedId = transactionMode === 'INBOUND' ? `RCV-${Date.now()}` : `PO-${Date.now()}`;
      
      // Mengunci nilai HPP Net sebelum dilempar ke Database/Print
      const processedCart = cart.map(c => {
         const q = Number(c.qtyInput) || 0;
         const d = Number(c.diskonPersen) || 0;
         if (transactionMode === 'INBOUND') {
            const hKotor = Number(c.hargaBeliKotorInput) || 0;
            const hppSatuan = hKotor - (hKotor * (d / 100));
            return { ...c, totalTagihanInput: hppSatuan * q, hppSatuan };
         }
         return c;
      });

      const payloadData = {
         notaId: generatedId, supplier: supplierName.toUpperCase(), faktur: invoiceNumber.toUpperCase() || '-',
         tipe: transactionMode, items: processedCart, totals, 
         payment: { method: paymentMethod, paid: Number(amountPaid)||0, dueDate: dueDate||'-' },
         waktu: tgl, status: transactionMode === 'INBOUND' ? 'COMPLETED' : 'DRAFT_PO'
      };

      if (transactionMode === 'INBOUND') {
         processedCart.forEach(c => {
            const q = Number(c.qtyInput) || 0;
            // 1. Injeksi Stok Gudang
            updates[getTenantPath(`MasterData_Barang/${c.id}/stokGudang`)] = increment(q);
            // 2. Update HPP Modal Baru & Harga Jual Grosir ke Database
            updates[getTenantPath(`MasterData_Barang/${c.id}/lastHpp`)] = c.hppSatuan;
            updates[getTenantPath(`MasterData_Barang/${c.id}/hargaJualGrosir`)] = Number(c.hargaJualGrosirInput) || c.hppSatuan;
            
            // 3. Catat di Stock Ledger
            const ledgerKey = push(ref(database, getTenantPath('Stock_Ledger'))).key;
            updates[getTenantPath(`Stock_Ledger/${ledgerKey}`)] = { transaksiId: generatedId, barangId: c.id, sku: c.sku, nama: c.nama, tipe: 'INBOUND_PENGADAAN', qty: q, tanggal: tgl };
         });

         // 4. Injeksi Finance Ledger (Hutang / Cash)
         const finKey = push(ref(database, getTenantPath('Finance_Ledger'))).key;
         if (paymentMethod === 'DEBT') {
            const sisaHutang = totals.grandTotal - (Number(amountPaid)||0);
            updates[getTenantPath(`Finance_Ledger/${finKey}`)] = { transaksiId: generatedId, kategori: 'HUTANG_SUPPLIER', nominal: sisaHutang, pihakTerkait: supplierName.toUpperCase(), keterangan: `Hutang Pengadaan Nota ${invoiceNumber}`, tanggal: tgl, status: 'BELUM_LUNAS' };
         } else {
            updates[getTenantPath(`Finance_Ledger/${finKey}`)] = { transaksiId: generatedId, kategori: 'PENGELUARAN_PENGADAAN', nominal: totals.grandTotal, pihakTerkait: supplierName.toUpperCase(), keterangan: `Pembelian Cash Nota ${invoiceNumber}`, tanggal: tgl };
         }
      }

      // Catat di History Utama
      updates[getTenantPath(`History_Pengadaan/${generatedId}`)] = payloadData;
      await update(ref(database), updates);

      if (action === 'print') {
         setPreviewData({ ...payloadData, waktu: new Date().toISOString() });
         setShowPreview(true);
      } else {
         alert(`${transactionMode === 'INBOUND' ? 'PENERIMAAN BARANG' : 'PURCHASE ORDER'} BERHASIL DISIMPAN!`);
      }

      setCart([]); setSupplierName(''); setInvoiceNumber('');
      setGlobalDiscount(''); setPpnPercent(''); setAmountPaid(''); setPaymentMethod('CASH');
      setActiveTab('PICKER');
    } catch (e) { alert("System Error: " + e.message); } 
    finally { setIsProcessing(false); }
  };

  const openFaktur = (data) => {
     setPreviewData(data);
     setShowPreview(true);
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, transactionMode, setTransactionMode,
    barangList, historyData, searchPicker, setSearchPicker, historySearch, setHistorySearch,
    cart, setCart, supplierName, setSupplierName, invoiceNumber, setInvoiceNumber,
    globalDiscount, setGlobalDiscount, ppnPercent, setPpnPercent, paymentMethod, setPaymentMethod, amountPaid, setAmountPaid, dueDate, setDueDate,
    isProcessing, showPreview, setShowPreview, previewData, setPreviewData,
    addToCart, calculateTotals, handleAuthorize, openFaktur
  };
};
