import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, push, serverTimestamp } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useKasirLapangan = (user) => {
  const [salesMode, setSalesMode] = useState('KANVAS'); // 'KANVAS' atau 'TO'
  const [cart, setCart] = useState([]);
  const [tasSales, setTasSales] = useState([]); // Stok di Mobil
  const [masterBarang, setMasterBarang] = useState([]); // Stok di Gudang Pusat
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState({ id: 'UMUM', nama: 'PELANGGAN UMUM' });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!user) return;

    // 1. Tarik Data Stok Gudang Pusat (Untuk TO)
    const unsubMaster = onValue(ref(database, getTenantPath('MasterData_Barang')), (s) => {
      if (s.exists()) setMasterBarang(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setMasterBarang([]);
    });

    // 2. Tarik Data Tas Sales (Stok di Mobil user ini)
    const unsubTas = onValue(ref(database, getTenantPath(`Tas_Sales/${user.uid}`)), (s) => {
      if (s.exists()) setTasSales(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setTasSales([]);
    });

    // 3. Tarik Data Pelanggan CRM
    const unsubPelanggan = onValue(ref(database, getTenantPath('MasterData_Pelanggan')), (s) => {
       const defUmum = { id: 'UMUM', nama: 'PELANGGAN UMUM' };
       if (s.exists()) setCustomers([defUmum, ...Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }))]);
       else setCustomers([defUmum]);
    });

    return () => { unsubMaster(); unsubTas(); unsubPelanggan(); };
  }, [user]);

  // Sumber data berubah tergantung Mode
  const activeProducts = salesMode === 'KANVAS' ? tasSales : masterBarang;

  const addToCart = (item) => {
    const existing = cart.find(x => x.id === item.id);
    const stokTersedia = salesMode === 'KANVAS' ? (Number(item.qtyTas) || 0) : (Number(item.stokGudang) || 0);

    if (existing) {
       if (salesMode === 'KANVAS' && existing.qty >= stokTersedia) return alert("Stok di mobil tidak cukup!");
       setCart(cart.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x));
    } else {
       if (salesMode === 'KANVAS' && stokTersedia <= 0) return alert("Barang di mobil habis!");
       setCart([...cart, { ...item, qty: 1, hargaVarian: Number(item.hargaJual) || 0 }]);
    }
  };

  const updateQty = (id, newQty) => {
    if (newQty <= 0) return setCart(cart.filter(x => x.id !== id));
    
    const itemInList = activeProducts.find(x => x.id === id);
    const stokTersedia = salesMode === 'KANVAS' ? (Number(itemInList?.qtyTas) || 0) : (Number(itemInList?.stokGudang) || 0);
    
    if (salesMode === 'KANVAS' && newQty > stokTersedia) return alert("Melebihi stok di mobil!");
    setCart(cart.map(x => x.id === id ? { ...x, qty: newQty } : x));
  };

  const calculateTotals = () => {
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    const grandTotal = cart.reduce((sum, i) => sum + (i.hargaVarian * i.qty), 0);
    return { totalQty, grandTotal };
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);

    try {
      const totals = calculateTotals();
      const updates = {};
      const time = serverTimestamp();

      if (salesMode === 'KANVAS') {
        // LOGIKA KANVAS: Langsung potong stok tas & catat Penjualan Lunas
        const trxId = push(ref(database)).key;
        updates[getTenantPath(`Transactions/${trxId}`)] = {
           type: 'SALES_KANVAS', salesId: user.uid, customerId: selectedCustomer.id,
           items: cart, total: totals.grandTotal, timestamp: time, status: 'PAID'
        };
        // Kurangi stok di tas mobil
        cart.forEach(item => {
           const sisaTas = (Number(item.qtyTas) || 0) - item.qty;
           updates[getTenantPath(`Tas_Sales/${user.uid}/${item.id}/qtyTas`)] = sisaTas;
        });

      } else {
        // LOGIKA TO (Taking Order): Buat Draft Pesanan ke Pusat, jangan potong stok dulu
        const soId = push(ref(database)).key;
        updates[getTenantPath(`Sales_Orders/${soId}`)] = {
           salesId: user.uid, customer: selectedCustomer, items: cart, 
           total: totals.grandTotal, timestamp: time, status: 'DRAFT_TO',
           keterangan: "Menunggu Loading Gudang besok pagi"
        };
      }

      await update(ref(database), updates);
      alert(salesMode === 'KANVAS' ? '✅ Penjualan Kanvas Berhasil!' : '📝 Order TO terkirim ke Gudang Pusat!');
      setCart([]);
      setIsCartOpen(false);
    } catch (e) { alert("Error: " + e.message); }
    finally { setIsProcessing(false); }
  };

  return {
    salesMode, setSalesMode, activeProducts, cart, isCartOpen, setIsCartOpen,
    customers, selectedCustomer, setSelectedCustomer, addToCart, updateQty,
    calculateTotals, handleCheckout, isProcessing
  };
};
