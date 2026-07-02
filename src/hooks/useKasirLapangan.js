import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, serverTimestamp } from 'firebase/database';
import { toast } from 'react-hot-toast';
import { useFirebaseList, useCompanyCode, workspacePath, snapshotToArray } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const useKasirLapangan = (userData) => {
  const [salesMode, setSalesMode] = useState('KANVAS');
  const [cart, setCart] = useState([]);
  const [tasSales, setTasSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState({ id: 'UMUM', nama: 'PELANGGAN UMUM' });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const companyCode = useCompanyCode();
  const { data: masterBarang } = useFirebaseList(workspacePath('Products'));

  useEffect(() => {
    if (!userData || !companyCode) return;

    const unsubTas = onValue(ref(database, `Workspaces/${companyCode}/Data/Tas_Sales/${userData.uid}`), (s) => {
      setTasSales(snapshotToArray(s));
    });

    const unsubPelanggan = onValue(ref(database, `Workspaces/${companyCode}/Data/Customers`), (s) => {
       const defUmum = { id: 'UMUM', nama: 'PELANGGAN UMUM' };
       if (s.exists()) {
           const custList = snapshotToArray(s).filter(c => c.id !== 'UMUM');
           setCustomers([defUmum, ...custList]);
       } else {
           setCustomers([defUmum]);
       }
    });

    return () => { unsubTas(); unsubPelanggan(); };
  }, [userData, companyCode]);

  const activeProducts = salesMode === 'KANVAS' ? tasSales : masterBarang;

  const addToCart = (item) => {
    const existing = cart.find(x => x.id === item.id);
    const stokTersedia = salesMode === 'KANVAS' ? (Number(item.qtyTas) || 0) : (Number(item.stokGudang) || 0);

    if (existing) {
       if (salesMode === 'KANVAS' && existing.qty >= stokTersedia) return toast.error("Stok di tas mobil tidak cukup!");
       setCart(cart.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x));
    } else {
       if (salesMode === 'KANVAS' && stokTersedia <= 0) return toast.error("Barang di tas mobil habis!");
       setCart([...cart, { ...item, qty: 1, hargaVarian: Number(item.hargaJual || item.harga) || 0 }]);
    }
  };

  const updateQty = (id, newQty) => {
    if (newQty <= 0) return setCart(cart.filter(x => x.id !== id));
    
    const itemInList = activeProducts.find(x => x.id === id);
    const stokTersedia = salesMode === 'KANVAS' ? (Number(itemInList?.qtyTas) || 0) : (Number(itemInList?.stokGudang) || 0);
    
    if (salesMode === 'KANVAS' && newQty > stokTersedia) return toast.error("Melebihi stok di mobil!");
    setCart(cart.map(x => x.id === id ? { ...x, qty: newQty } : x));
  };

  const calculateTotals = () => {
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    const grandTotal = cart.reduce((sum, i) => sum + (i.hargaVarian * i.qty), 0);
    return { totalQty, grandTotal };
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: "Memproses Transaksi Lapangan...",
      successMsg: salesMode === 'KANVAS' ? 'Penjualan Kanvas Berhasil!' : 'Order TO terkirim ke Pusat!',
      successIcon: '✅',
      fn: async () => {
        const totals = calculateTotals();
        const updates = {};
        const time = serverTimestamp();

        if (salesMode === 'KANVAS') {
          const trxId = `TRX-KV-${Date.now()}`;
          updates[`Workspaces/${companyCode}/Data/Transactions/${trxId}`] = {
             type: 'SALES_KANVAS', 
             salesId: userData.uid, 
             salesName: userData.nama || 'Sales',
             customerId: selectedCustomer.id,
             customerName: selectedCustomer.nama,
             items: cart, 
             total: totals.grandTotal, 
             timestamp: time, 
             status: 'PAID',
             metodeBayar: 'CASH_TO_SALES'
          };
          
          cart.forEach(item => {
             const sisaTas = (Number(item.qtyTas) || 0) - item.qty;
             updates[`Workspaces/${companyCode}/Data/Tas_Sales/${userData.uid}/${item.id}/qtyTas`] = sisaTas;
          });

        } else {
          const soId = `SO-${Date.now()}`;
          updates[`Workspaces/${companyCode}/Data/Sales_Orders/${soId}`] = {
             salesId: userData.uid, 
             salesName: userData.nama || 'Sales',
             customerId: selectedCustomer.id,
             customerName: selectedCustomer.nama,
             items: cart, 
             total: totals.grandTotal, 
             timestamp: time, 
             status: 'DRAFT_TO',
             keterangan: "Menunggu Loading Gudang Pagi Ini"
          };
        }

        await update(ref(database), updates);
        setCart([]);
        setIsCartOpen(false);
      },
    });
  };

  return {
    salesMode, setSalesMode, activeProducts, cart, isCartOpen, setIsCartOpen,
    customers, selectedCustomer, setSelectedCustomer, addToCart, updateQty,
    calculateTotals, handleCheckout, isProcessing
  };
};
