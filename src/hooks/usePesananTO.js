import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, get } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const usePesananTO = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Tarik hanya pesanan yang berstatus DRAFT_TO
    const unsub = onValue(ref(database, getTenantPath('Sales_Orders')), (s) => {
      if (s.exists()) {
        const allOrders = Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] }));
        const pendingOrders = allOrders.filter(o => o.status === 'DRAFT_TO');
        // Urutkan dari yang terbaru
        setOrders(pendingOrders.sort((a, b) => b.timestamp - a.timestamp));
      } else setOrders([]);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleApprove = async (order) => {
    if (!confirm("Otorisasi Pengiriman & Pindahkan stok ke Tas Sales?")) return;
    setIsProcessing(true);
    
    try {
      const updates = {};
      
      // 1. Cek isi Tas Sales Budi (Sales) saat ini
      const tasRef = ref(database, getTenantPath(`Tas_Sales/${order.salesId}`));
      const tasSnap = await get(tasRef);
      const currentTas = tasSnap.exists() ? tasSnap.val() : {};

      // 2. Loop setiap barang yang dipesan untuk dimutasi
      order.items.forEach(item => {
         // A. Kurangi Gudang Utama
         const sisaGudang = (Number(item.stokGudang) || 0) - item.qty;
         updates[getTenantPath(`MasterData_Barang/${item.id}/stokGudang`)] = sisaGudang < 0 ? 0 : sisaGudang;

         // B. Tambah ke Tas Mobil Sales
         const existingTasItem = currentTas[item.id] || { ...item, qtyTas: 0 };
         existingTasItem.qtyTas = (Number(existingTasItem.qtyTas) || 0) + item.qty;
         updates[getTenantPath(`Tas_Sales/${order.salesId}/${item.id}`)] = existingTasItem;
      });

      // 3. Ubah status pesanan menjadi APPROVED
      updates[getTenantPath(`Sales_Orders/${order.id}/status`)] = 'APPROVED';

      await update(ref(database), updates);
      alert("✅ OTORISASI BERHASIL! Stok Gudang berpindah ke Mobil Sales.");
      setSelectedOrder(null);
    } catch (error) {
      alert("❌ Gagal: " + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (order) => {
    if (!confirm("Tolak pesanan ini?")) return;
    setIsProcessing(true);
    try {
      const updates = {};
      updates[getTenantPath(`Sales_Orders/${order.id}/status`)] = 'REJECTED';
      await update(ref(database), updates);
      setSelectedOrder(null);
    } catch (error) { alert(error.message); }
    finally { setIsProcessing(false); }
  };

  return { orders, loading, selectedOrder, setSelectedOrder, handleApprove, handleReject, isProcessing };
};
