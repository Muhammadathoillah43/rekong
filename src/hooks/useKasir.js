import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, push, serverTimestamp, onValue, increment } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useKasir = () => {
  const [viewMode, setViewMode] = useState('POS'); 
  const [activeTab, setActiveTab] = useState('CATALOG'); 
  const [barangList, setBarangList] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [promos, setPromos] = useState([]); // 🚀 TAMPUNGAN DATA PROMO
  const [isProcessing, setIsProcessing] = useState(false);

  const [searchCatalog, setSearchCatalog] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('CASH'); 
  const [amountPaid, setAmountPaid] = useState('');
  
  const [pelangganList, setPelangganList] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState({ id: 'UMUM', nama: 'UMUM (TANPA DISKON)', totalHutang: 0 });
  const [searchCustomer, setSearchCustomer] = useState('');
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);

  const [sourceGudang, setSourceGudang] = useState(false); 
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [heldCarts, setHeldCarts] = useState([]);

  const totalItemQty = cart.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    const unsubBarang = onValue(ref(database, getTenantPath('MasterData_Barang')), (s) => {
      if (s.exists()) setBarangList(Object.keys(s.val()).map(key => ({ id: key, ...s.val()[key] })));
      else setBarangList([]);
    });
    const unsubHistory = onValue(ref(database, getTenantPath('History_Transaksi')), (s) => {
      if (s.exists()) setHistoryData(Object.values(s.val()).sort((a, b) => b.waktu - a.waktu));
      else setHistoryData([]);
    });
    const unsubPelanggan = onValue(ref(database, getTenantPath('MasterData_Pelanggan')), (s) => {
       const defaultUmum = { id: 'UMUM', nama: 'UMUM (TANPA DISKON)', totalHutang: 0 };
       if (s.exists()) {
          const list = Object.keys(s.val()).map(key => ({ id: key, ...s.val()[key] }));
          setPelangganList([defaultUmum, ...list]);
       } else setPelangganList([defaultUmum]);
    });
    // 🚀 SINKRONISASI MESIN PROMO
    const unsubPromo = onValue(ref(database, getTenantPath('MasterData_Promo')), (s) => {
       if (s.exists()) setPromos(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
       else setPromos([]);
    });

    return () => { unsubBarang(); unsubHistory(); unsubPelanggan(); unsubPromo(); };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F1') {
        e.preventDefault(); setActiveTab('CART'); document.getElementById('input-uang-bayar')?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault(); setActiveTab('CATALOG'); document.getElementById('search-kasir')?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault(); if (cart.length > 0) holdTransaction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, selectedCustomer]);

  const holdTransaction = () => {
    if (cart.length === 0) return alert("Keranjang masih kosong!");
    const newHold = { id: `HOLD-${Date.now()}`, time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), customer: selectedCustomer, cartData: [...cart] };
    setHeldCarts([...heldCarts, newHold]); setCart([]); setSelectedCustomer({ id: 'UMUM', nama: 'UMUM (TANPA DISKON)', totalHutang: 0 }); setAmountPaid('');
  };

  const recallTransaction = (holdId) => {
    if (cart.length > 0) {
       if (!window.confirm("Keranjang belum kosong! Tahan keranjang ini dulu?")) return;
       holdTransaction(); 
    }
    const target = heldCarts.find(h => h.id === holdId);
    if (target) { setCart(target.cartData); setSelectedCustomer(target.customer); setHeldCarts(heldCarts.filter(h => h.id !== holdId)); }
  };

  const getMultiplier = (item, uomPilihan) => {
    if (item.tipeUom === '3_LEVEL') {
      if (uomPilihan === item.satuanBesar) return (Number(item.konversiBesarTengah) || 1) * (Number(item.konversiTengahKecil) || 1);
      if (uomPilihan === item.satuanTengah) return Number(item.konversiTengahKecil) || 1;
      return 1;
    } else {
      if (uomPilihan === item.satuanBesar) return Number(item.konversiBesarKecil || item.konversi) || 1;
      return 1;
    }
  };

  const addToCart = (item, selectedUom) => {
    const customIdId = `${item.id}_${selectedUom}`;
    const existing = cart.find(x => x.customId === customIdId);
    const multiplier = getMultiplier(item, selectedUom);
    const stokPcsTersedia = sourceGudang ? (Number(item.stokGudang)||0) : (Number(item.stokToko)||0);
    const limitVarian = Math.floor(stokPcsTersedia / multiplier);

    if (limitVarian <= 0) return alert(`Stok ${selectedUom} tidak mencukupi!`);
    if (existing) {
      if (existing.qty >= limitVarian) return alert(`Maksimal stok tercapai untuk ${selectedUom}!`);
      setCart(cart.map(x => x.customId === customIdId ? { ...x, qty: x.qty + 1 } : x));
    } else {
      let hargaVarian = (Number(item.hargaJual) || 0) * multiplier;
      if (sourceGudang && multiplier > 1) hargaVarian = (Number(item.lastHpp) || 0) * multiplier; 
      setCart([...cart, { ...item, customId: customIdId, qty: 1, varianUom: selectedUom, multiplierPcs: multiplier, hargaVarian }]);
    }
  };

  const updateQty = (customId, newQty) => {
    const itemInCart = cart.find(x => x.customId === customId);
    if (!itemInCart) return;
    const itemInList = barangList.find(x => x.id === itemInCart.id);
    const stokPcsTersedia = sourceGudang ? (Number(itemInList?.stokGudang)||0) : (Number(itemInList?.stokToko)||0);
    const limitVarian = Math.floor(stokPcsTersedia / itemInCart.multiplierPcs);

    if (newQty > limitVarian) return alert("Maksimal stok tercapai!");
    if (newQty <= 0) setCart(cart.filter(x => x.customId !== customId));
    else setCart(cart.map(x => x.customId === customId ? { ...x, qty: newQty } : x));
  };

  // 🚀 ALGORITMA AI PROMO & DISKON SULTAN
  const calculateTotals = () => {
    let subtotal = 0; let totalDiscount = 0; let totalModal = 0;
    const activePromos = promos.filter(p => p.status === 'AKTIF');

    const calculatedCart = cart.map(item => {
      const gross = item.hargaVarian * item.qty;
      let finalDiscNominal = 0;
      let appliedPromo = null;

      // 1. Cek Diskon Member (CRM)
      let crmDisc = 0;
      if (selectedCustomer?.diskonKhusus?.[item.id]) crmDisc = Number(selectedCustomer.diskonKhusus[item.id]);

      // 2. Cek Promo Aktif (Marketing)
      const validPromo = activePromos.find(p => p.targetBarangId === 'ALL' || p.targetBarangId === item.id);
      
      if (validPromo && item.qty >= validPromo.syaratQty) {
          if (validPromo.tipePromo === 'DISC_PERCENT') {
              const promoDisc = Number(validPromo.rewardValue);
              if (promoDisc > crmDisc) {
                  finalDiscNominal = gross * (promoDisc / 100);
                  appliedPromo = validPromo.namaPromo;
              } else {
                  finalDiscNominal = gross * (crmDisc / 100);
                  if (crmDisc > 0) appliedPromo = 'MEMBER CRM';
              }
          } else if (validPromo.tipePromo === 'BUY_X_GET_Y') {
              // Algoritma Beli X Gratis Y
              const groupSize = validPromo.syaratQty + validPromo.rewardValue;
              const freeQty = Math.floor(item.qty / groupSize) * validPromo.rewardValue;
              finalDiscNominal = freeQty * item.hargaVarian;
              if (finalDiscNominal > 0) appliedPromo = validPromo.namaPromo;
              else {
                  finalDiscNominal = gross * (crmDisc / 100);
                  if (crmDisc > 0) appliedPromo = 'MEMBER CRM';
              }
          }
      } else {
          finalDiscNominal = gross * (crmDisc / 100);
          if (crmDisc > 0) appliedPromo = 'MEMBER CRM';
      }

      subtotal += gross; totalDiscount += finalDiscNominal;
      totalModal += ((Number(item.lastHpp) || 0) * (item.qty * item.multiplierPcs));

      return { ...item, gross, finalDiscNominal, appliedPromo, net: gross - finalDiscNominal };
    });

    const grandTotal = subtotal - totalDiscount; 
    const paid = Number(amountPaid) || 0;
    const change = paid - grandTotal;
    return { subtotal, totalDiscount, grandTotal, paid, change, totalModal, netProfit: grandTotal - totalModal, calculatedCart };
  };

  const handleCheckout = async (action = 'save') => {
    const totals = calculateTotals();
    if (isProcessing || cart.length === 0) return alert("Keranjang Kosong!");
    if (paymentMethod === 'PIUTANG' && selectedCustomer.id === 'UMUM') return alert("SOP PIUTANG: Wajib pilih pelanggan dari Buku CRM!");
    if (paymentMethod !== 'PIUTANG' && totals.paid < totals.grandTotal) return alert("Uang bayar kurang!");

    setIsProcessing(true);
    try {
      const transId = `INV-${Date.now()}`;
      const tgl = serverTimestamp();
      const updates = {};
      const transData = { transId, kasir: 'POS TERMINAL', pelangganId: selectedCustomer.id, pelangganNama: selectedCustomer.nama, items: totals.calculatedCart, totals, metode: paymentMethod, waktu: tgl, sourceStok: sourceGudang ? 'GUDANG' : 'ETALASE', status: paymentMethod === 'PIUTANG' ? 'HUTANG_PELANGGAN' : 'LUNAS' };
      
      updates[getTenantPath(`History_Transaksi/${transId}`)] = transData;
      totals.calculatedCart.forEach(item => {
        const pcs = item.qty * item.multiplierPcs;
        updates[getTenantPath(`MasterData_Barang/${item.id}/${sourceGudang ? 'stokGudang' : 'stokToko'}`)] = increment(-pcs);
      });

      const finKey = push(ref(database, getTenantPath('Finance_Ledger'))).key;
      updates[getTenantPath(`Finance_Ledger/${finKey}`)] = { transaksiId: transId, kategori: 'PENJUALAN', nominal: paymentMethod === 'PIUTANG' ? totals.grandTotal : totals.paid, tipe: paymentMethod === 'PIUTANG' ? 'PIUTANG' : 'UANG_MASUK', metode: paymentMethod, tanggal: tgl, keterangan: `Penjualan ${sourceGudang ? 'Grosir' : 'Ecer'} (${selectedCustomer.nama})` };
      if (paymentMethod === 'PIUTANG' && selectedCustomer.id !== 'UMUM') updates[getTenantPath(`MasterData_Pelanggan/${selectedCustomer.id}/totalHutang`)] = increment(totals.grandTotal);

      await update(ref(database), updates);
      if (action === 'print') { setReceiptData(transData); setShowReceipt(true); } 
      else alert("TRANSAKSI BERHASIL DISIMPAN!");

      setCart([]); setAmountPaid(''); setPaymentMethod('CASH'); setSelectedCustomer({ id: 'UMUM', nama: 'UMUM (TANPA DISKON)', totalHutang: 0 });
    } catch (e) { alert(e.message); } finally { setIsProcessing(false); }
  };

  const handleAddPelangganBaru = async (nama) => {
     if(!nama) return;
     const idBaru = `CUST-${Date.now()}`;
     const newCust = { nama: nama.toUpperCase(), totalHutang: 0, tglDaftar: serverTimestamp() };
     await update(ref(database, getTenantPath(`MasterData_Pelanggan/${idBaru}`)), newCust);
     setSelectedCustomer({ id: idBaru, ...newCust }); setSearchCustomer(''); setIsCustomerDropdownOpen(false);
  };

  const handleScanBarcode = (scannedSku) => {
    if (!scannedSku) return;
    const itemFound = barangList.find(b => (b.sku || '').toUpperCase() === scannedSku.toUpperCase());
    if (itemFound) {
       addToCart(itemFound, itemFound.satuanKecil || 'PCS');
       setSearchCatalog('');
       try { new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU...').play().catch(()=>{}); } catch (e) {}
    } else {
       alert(`Barang dengan Barcode [${scannedSku}] tidak ditemukan di Database!`);
       setSearchCatalog('');
    }
  };
  
  return {
    viewMode, setViewMode, activeTab, setActiveTab, barangList, historyData, isProcessing,
    searchCatalog, setSearchCatalog, cart, setCart, totalItemQty,
    paymentMethod, setPaymentMethod, amountPaid, setAmountPaid, showReceipt, setShowReceipt, receiptData, setReceiptData,
    sourceGudang, setSourceGudang, pelangganList, selectedCustomer, setSelectedCustomer, searchCustomer, setSearchCustomer, isCustomerDropdownOpen, setIsCustomerDropdownOpen,
    heldCarts, holdTransaction, recallTransaction, handleAddPelangganBaru, handleScanBarcode, getMultiplier, addToCart, updateQty, calculateTotals, handleCheckout
  };
};
