import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, get, serverTimestamp } from 'firebase/database';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const usePesananTO = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const companyCode = useCompanyCode();
  const { data: allOrders, loading } = useFirebaseList(workspacePath('Sales_Orders'));

  const orders = allOrders
    .filter(o => o.status === 'DRAFT_TO')
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  const handleApprove = async (order) => {
    if (!window.confirm(`Otorisasi pesanan ${order.customer?.nama} & muat barang ke mobil sales?`)) return;

    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: "Loading barang ke Tas Sales...",
      successMsg: "OTORISASI BERHASIL! Stok termuat ke mobil.",
      fn: async () => {
        const updates = {};
        
        const tasRef = ref(database, `Workspaces/${companyCode}/Data/Tas_Sales/${order.salesId}`);
        const tasSnap = await get(tasRef);
        const currentTas = tasSnap.exists() ? tasSnap.val() : {};

        order.items.forEach(item => {
           const sisaGudang = (Number(item.stokGudang) || 0) - item.qty;
           updates[`Workspaces/${companyCode}/Data/Products/${item.id}/stokGudang`] = sisaGudang < 0 ? 0 : sisaGudang;

           const existingTasItem = currentTas[item.id] || { ...item, qtyTas: 0 };
           existingTasItem.qtyTas = (Number(existingTasItem.qtyTas) || 0) + item.qty;
           updates[`Workspaces/${companyCode}/Data/Tas_Sales/${order.salesId}/${item.id}`] = existingTasItem;
        });

        updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/status`] = 'APPROVED';
        updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/approvedAt`] = serverTimestamp();

        await update(ref(database), updates);
        setSelectedOrder(null);
      },
    });
  };

  const handleReject = async (order) => {
    if (!window.confirm("Tolak pesanan ini?")) return;

    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: "Membatalkan Pesanan...",
      successMsg: "Pesanan Ditolak!",
      fn: async () => {
        const updates = {};
        updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/status`] = 'REJECTED';
        updates[`Workspaces/${companyCode}/Data/Sales_Orders/${order.id}/rejectedAt`] = serverTimestamp();
        
        await update(ref(database), updates);
        setSelectedOrder(null);
      },
    });
  };

  return { orders, loading, selectedOrder, setSelectedOrder, handleApprove, handleReject, isProcessing };
};
