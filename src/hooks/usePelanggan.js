import { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, update, serverTimestamp } from 'firebase/database';
import { useFirebaseList, useCompanyCode, workspacePath } from '../utils/firebase';
import { withToastAsync } from '../utils/toast';

export const usePelanggan = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('totalSpend'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [selectedCustomerForDiscount, setSelectedCustomerForDiscount] = useState(null);

  const companyCode = useCompanyCode();
  const { data: customers } = useFirebaseList(
    workspacePath('Customers'),
    { transform: (list) => list.filter(c => c.id !== 'UMUM') }
  );
  const { data: catalog } = useFirebaseList(workspacePath('Products'));

  const filteredCustomers = customers
    .filter(c => (c.nama||'').toLowerCase().includes(searchTerm.toLowerCase()) || (c.telepon||'').includes(searchTerm))
    .sort((a, b) => (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0));

  const saveCustomer = async (form) => {
    await withToastAsync({
      setProcessing: () => {},
      loadingMsg: "Sinkronisasi Member...",
      successMsg: "Database Member Diperbarui!",
      fn: async () => {
        const id = form.id || `CUST-${Date.now()}`;
        const payload = {
          ...form,
          id,
          nama: (form.nama || '').toUpperCase(),
          updatedAt: serverTimestamp(),
          totalSpend: Number(form.totalSpend) || 0,
          totalHutang: Number(form.totalHutang) || 0,
          poin: Number(form.poin) || 0
        };
        
        if (!form.id) payload.tglDaftar = serverTimestamp();

        await update(ref(database, `Workspaces/${companyCode}/Data/Customers/${id}`), payload);
        setIsModalOpen(false);
        setEditingCustomer(null);
      },
    });
  };

  const saveCustomDiscount = async (custId, barangId, diskonPersen) => {
    await withToastAsync({
      setProcessing: () => {},
      loadingMsg: "Menyuntikkan Diskon VIP...",
      successMsg: "Diskon Terkunci di Terminal Kasir!",
      fn: async () => {
        await update(ref(database, `Workspaces/${companyCode}/Data/Customers/${custId}/diskonKhusus`), {
           [barangId]: Number(diskonPersen)
        });
      },
    });
  };

  return { 
     filteredCustomers, searchTerm, setSearchTerm, sortBy, setSortBy, 
     isModalOpen, setIsModalOpen, editingCustomer, setEditingCustomer, saveCustomer,
     catalog, isDiscountModalOpen, setIsDiscountModalOpen, selectedCustomerForDiscount, setSelectedCustomerForDiscount, saveCustomDiscount
  };
};
