import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, serverTimestamp, increment } from 'firebase/database';
import { toast } from 'react-hot-toast';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';
import { getUomMultiplier } from '../utils/uom';
import { withToastAsync } from '../utils/toast';

export const useKasir = () => {
  const [activeTab, setActiveTab] = useState('CATALOG'); 
  const [cart, setCart] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchCatalog, setSearchCatalog] = useState('');
  const [amountPaid, setAmountPaid] = useState('');

  const companyCode = useCompanyCode();
  const { data: barangList } = useFirebaseList(workspacePath('Products'));
  const totalItemQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);

  const addToCart = (item, selectedUom) => {
    const customId = `${item.id}_${selectedUom}`;
    const existing = cart.find(x => x.customId === customId);
    const multiplier = getUomMultiplier(item, selectedUom);
    
    const isRetail = multiplier === 1; 
    const source = isRetail ? 'ETALASE' : 'GUDANG';
    const currentStock = isRetail ? (Number(item.stokToko)||0) : (Number(item.stokGudang)||0);

    if (currentStock < multiplier) return toast.error(`Stok ${source} Habis!`);
    
    if (existing) {
      setCart(cart.map(x => x.customId === customId ? { ...x, qty: x.qty + 1 } : x));
    } else {
      let hargaAwal = isRetail ? (Number(item.hargaJual) || 0) : (Number(item.hargaJualGrosirStandar) || 0);
      setCart([...cart, { 
        ...item, customId, qty: 1, varianUom: selectedUom, 
        multiplierPcs: multiplier, stockSource: source, hargaVarian: hargaAwal 
      }]);
    }
    toast.success(`${selectedUom} masuk keranjang`);
  };

  const updateQty = (customId, newQty) => {
    if (newQty <= 0) return setCart(cart.filter(x => x.customId !== customId));
    setCart(cart.map(x => x.customId === customId ? { ...x, qty: newQty } : x));
  };

  const calculateTotals = () => {
    let subtotal = 0;
    const calculatedCart = cart.map(item => {
      let price = Number(item.hargaVarian) || 0;
      const minQty = Number(item.minQtyGrosir) || 999999;
      
      if (item.stockSource === 'GUDANG' && item.qty >= minQty && item.hargaJualGrosir) {
          price = Number(item.hargaJualGrosir);
      }
      
      const gross = price * item.qty;
      subtotal += gross;
      return { ...item, price, gross };
    });
    return { subtotal, grandTotal: subtotal, calculatedCart, change: (Number(amountPaid)||0) - subtotal };
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const totals = calculateTotals();

    await withToastAsync({
      setProcessing: setIsProcessing,
      loadingMsg: "Sinkronisasi Stok...",
      successMsg: "TRANSAKSI BERHASIL!",
      fn: async () => {
        const transId = `INV-${Date.now()}`;
        const updates = {};
        totals.calculatedCart.forEach(item => {
          const totalPcs = item.qty * item.multiplierPcs;
          const field = item.stockSource === 'GUDANG' ? 'stokGudang' : 'stokToko';
          updates[`Workspaces/${companyCode}/Data/Products/${item.id}/${field}`] = increment(-totalPcs);
        });
        updates[`Workspaces/${companyCode}/Data/History_Transaksi/${transId}`] = { transId, items: totals.calculatedCart, totals, waktu: serverTimestamp() };
        await update(ref(database), updates);
        setCart([]); setActiveTab('CATALOG'); setAmountPaid('');
      },
    });
  };

  return { barangList, cart, setCart, addToCart, updateQty, calculateTotals, handleCheckout, activeTab, setActiveTab, searchCatalog, setSearchCatalog, amountPaid, setAmountPaid, totalItemQty, isProcessing };
};
export default useKasir;
