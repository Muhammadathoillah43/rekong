import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, onValue, increment } from 'firebase/database';

export const useB2B = () => {
  const [viewMode, setViewMode] = useState('DRAFTING'); // DRAFTING atau HISTORY
  const [activeTab, setActiveTab] = useState('CATALOG'); 
  const [barangList, setBarangList] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // States Transaksi B2B
  const [searchCatalog, setSearchCatalog] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('TRANSFER'); // CASH, TRANSFER, TERMIN
  const [jatuhTempo, setJatuhTempo] = useState(''); // Khusus Termin
  const [keterangan, setKeterangan] = useState('');

  // States Dokumen Cetak (A4)
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  useEffect(() => {
    // Ambil data barang yang ada stok di GUDANG
    const unsubBarang = onValue(ref(database, 'MasterData_Barang'), (s) => {
      if (s.exists()) {
        const items = Object.keys(s.val()).map(key => ({ id: key, ...s.val()[key] })).filter(b => b.stokGudang > 0);
        setBarangList(items);
      } else { setBarangList([]); }
    }, (error) => {
      alert("Gagal memuat data barang: " + error.message);
    });
    const unsubHistory = onValue(ref(database, 'History_B2B'), (s) => {
      if (s.exists()) {
        setHistoryData(Object.values(s.val()).sort((a, b) => b.waktu - a.waktu));
      } else { setHistoryData([]); }
    }, (error) => {
      alert("Gagal memuat riwayat B2B: " + error.message);
    });
    return () => { unsubBarang(); unsubHistory(); };
  }, []);

  const addToCart = (item) => {
    const existing = cart.find(x => x.id === item.id);
    if (existing) {
      if (existing.qty >= item.stokGudang) return alert("Maksimal stok gudang tercapai!");
      setCart(cart.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x));
    } else {
      // Default harga deal = harga jual, tapi bisa di-edit di cart (Negosiasi B2B)
      setCart([...cart, { ...item, qty: 1, hargaDeal: item.hargaJual || 0 }]);
    }
  };

  const calculateTotals = () => {
    let grandTotal = 0;
    cart.forEach(item => {
      grandTotal += (Number(item.hargaDeal) || 0) * (Number(item.qty) || 0);
    });
    return { grandTotal };
  };

  const handleCheckout = async () => {
    const { grandTotal } = calculateTotals();
    if (isProcessing || cart.length === 0) return alert("Keranjang Kosong!");
    if (!customerName.trim()) return alert("Nama Perusahaan/Klien wajib diisi untuk B2B!");
    if (paymentMethod === 'TERMIN' && !jatuhTempo) return alert("Tanggal Jatuh Tempo wajib diisi untuk pembayaran Termin!");

    // Validasi Stok Gudang Terkini
    for (let item of cart) {
       if (item.qty > item.stokGudang) return alert(`Stok ${item.nama} di Gudang tidak mencukupi! Sisa: ${item.stokGudang}`);
    }

    setIsProcessing(true);
    try {
      const invId = `INV-B2B-${Date.now()}`;
      const tgl = serverTimestamp();
      const updates = {};

      // 1. Simpan Riwayat B2B
      const transData = {
        invId, klien: customerName.toUpperCase(), items: cart, total: grandTotal, 
        metode: paymentMethod, jatuhTempo: paymentMethod === 'TERMIN' ? jatuhTempo : null,
        keterangan, waktu: tgl, status: paymentMethod === 'TERMIN' ? 'PIUTANG_BELUM_LUNAS' : 'LUNAS'
      };
      updates[`History_B2B/${invId}`] = transData;

      // 2. Potong Stok Gudang (Bukan Etalase)
      cart.forEach(item => {
        updates[`MasterData_Barang/${item.id}/stokGudang`] = increment(-item.qty);
      });

      // 3. Catat di Finance Ledger
      const finKey = push(ref(database, 'Finance_Ledger')).key;
      updates[`Finance_Ledger/${finKey}`] = {
        transaksiId: invId, kategori: 'PENJUALAN_B2B', 
        nominal: grandTotal,
        tipe: paymentMethod === 'TERMIN' ? 'PIUTANG' : 'UANG_MASUK', 
        metode: paymentMethod, tanggal: tgl,
        keterangan: `Faktur Grosir: ${customerName.toUpperCase()}`
      };

      await update(ref(database), updates);
      
      setInvoiceData(transData);
      setShowInvoice(true);

      // Reset
      setCart([]); setCustomerName(''); setJatuhTempo(''); setKeterangan(''); setPaymentMethod('TRANSFER');
    } catch (e) { alert(e.message); } finally { setIsProcessing(false); }
  };

  return {
    viewMode, setViewMode, activeTab, setActiveTab, barangList, historyData, isProcessing,
    searchCatalog, setSearchCatalog, historySearch, setHistorySearch, cart, setCart, 
    paymentMethod, setPaymentMethod, customerName, setCustomerName, jatuhTempo, setJatuhTempo, keterangan, setKeterangan,
    showInvoice, setShowInvoice, invoiceData, setInvoiceData,
    addToCart, calculateTotals, handleCheckout
  };
};
