import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, get, serverTimestamp } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const usePesananTO = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;
    
    // 🚀 Tarik pesanan yang butuh Approval
    const unsub = onValue(ref(database, `Workspaces/${companyCode}/Data/Sales_Orders`), (s) => {
      if (s.exists()) {
        const allOrders = Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }));
        const pendingOrders = allOrders.filter(o => o.status === 'DRAFT_TO');
        setOrders(pendingOrders.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
      } else setOrders([]);
      setLoading(false);
    }, (error) => {
      toast.error("Gagal memuat pesanan: " + error.message);
      setLoading(false);
    });
    return () => unsub();
  }, [companyCode]);

  const handleApprove = async (order) => {
    if (!window.confirm(`Otorisasi pesanan ${order.customer?.nama} & muat barang ke mobil sales?`)) return;
    setIsProcessing(true);
    const loadId = toast.loading("Loading barang ke Tas Sales...");
    
    try {
      const updates = {};
      
      // 1. Cek isi Tas Sales saat ini
      const tasRef = ref(database, `Workspaces/${companyCode}/Data/Tas_Sales/${order.salesId}`);
      const tasSnap = await get(tasRef);
      const currentTas = tasSnap.exists() ? tasSnap.val() : {};

      // 2. Loop mutasi
      order.items.forEach(item => {
         // Kurangi Gudang Utama
         const sisaGudang = (Number(item.stokGudang) || 0) - item.qty;
         updates[`Workspaces/${companyCode}/Data/Products/${item.id}/stokGudang`] = sisaGudang < 0 ? 0 : sisaGudang;

         // Tambah ke Tas Sales
         const existingTasItem = currentTas[item.id] || { ...item, qtyTas: 0 };
         existingTasItem.qtyTas = (Number(existingTasItem.qtyTas) || 0) + item.qty;
         updates[`Workspaces/${companyCode}/Data/Tas_Sales/${order.salesId}/${item.id}`] = existingTasItem;
      });

      // 3. Ubah status & Catat Waktu
      updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/status`] = 'APPROVED';
      updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/approvedAt`] = serverTimestamp();

      await update(ref(database), updates);
      toast.success("OTORISASI BERHASIL! Stok termuat ke mobil.", { id: loadId });
      setSelectedOrder(null);
    } catch (error) {
      toast.error("Gagal: " + error.message, { id: loadId });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (order) => {
    if (!window.confirm("Tolak pesanan ini?")) return;
    setIsProcessing(true);
    const loadId = toast.loading("Membatalkan Pesanan...");
    try {
      const updates = {};
      updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/status`] = 'REJECTED';
      updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/rejectedAt`] = serverTimestamp();
      
      await update(ref(database), updates);
      toast.success("Pesanan Ditolak!", { id: loadId });
      setSelectedOrder(null);
    } catch (error) { toast.error(error.message, { id: loadId }); }
    finally { setIsProcessing(false); }
  };

  return { orders, loading, selectedOrder, setSelectedOrder, handleApprove, handleReject, isProcessing };
};
