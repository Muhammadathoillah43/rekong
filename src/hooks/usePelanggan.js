import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, serverTimestamp } from 'firebase/database';
import { toast } from 'react-hot-toast';

export const usePelanggan = () => {
  const [customers, setCustomers] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('totalSpend'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [selectedCustomerForDiscount, setSelectedCustomerForDiscount] = useState(null);

  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;

    // 🚀 JALUR V8: DATABASE PELANGGAN
    const custRef = ref(database, `Workspaces/${companyCode}/Data/Customers`);
    const unsubCust = onValue(custRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const list = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter(c => c.id !== 'UMUM');
        setCustomers(list);
      } else setCustomers([]);
    }, (error) => {
      toast.error("Gagal memuat data pelanggan: " + error.message);
    });

    // 🚀 JALUR V8: DATABASE PRODUK (Untuk Suntik Diskon VIP)
    const catRef = ref(database, `Workspaces/${companyCode}/Data/Products`);
    const unsubCat = onValue(catRef, (snapshot) => {
       if (snapshot.exists()) setCatalog(Object.keys(snapshot.val()).map(k => ({ id: k, ...snapshot.val()[k] })));
    }, (error) => {
      toast.error("Gagal memuat katalog produk: " + error.message);
    });

    return () => { unsubCust(); unsubCat(); };
  }, [companyCode]);

  const filteredCustomers = customers
    .filter(c => (c.nama||'').toLowerCase().includes(searchTerm.toLowerCase()) || (c.telepon||'').includes(searchTerm))
    .sort((a, b) => (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0));

  const saveCustomer = async (form) => {
    const loadId = toast.loading("Sinkronisasi Member...");
    try {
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
      toast.success("Database Member Diperbarui!", { id: loadId });
      setIsModalOpen(false);
      setEditingCustomer(null);
    } catch (err) { toast.error(err.message, { id: loadId }); }
  };

  const saveCustomDiscount = async (custId, barangId, diskonPersen) => {
     const loadId = toast.loading("Menyuntikkan Diskon VIP...");
     try {
        await update(ref(database, `Workspaces/${companyCode}/Data/Customers/${custId}/diskonKhusus`), {
           [barangId]: Number(diskonPersen)
        });
        toast.success("Diskon Terkunci di Terminal Kasir!", { id: loadId });
     } catch (err) { toast.error(err.message, { id: loadId }); }
  };

  return { 
     filteredCustomers, searchTerm, setSearchTerm, sortBy, setSortBy, 
     isModalOpen, setIsModalOpen, editingCustomer, setEditingCustomer, saveCustomer,
     catalog, isDiscountModalOpen, setIsDiscountModalOpen, selectedCustomerForDiscount, setSelectedCustomerForDiscount, saveCustomDiscount
  };
};
