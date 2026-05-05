import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, update, serverTimestamp } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const usePelanggan = () => {
  const [customers, setCustomers] = useState([]);
  const [catalog, setCatalog] = useState([]); // Katalog barang untuk diskon khusus
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('totalSpend'); 
  
  // States Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null); // Untuk Edit
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [selectedCustomerForDiscount, setSelectedCustomerForDiscount] = useState(null);

  useEffect(() => {
    // 1. Ambil Data Pelanggan (Sinkron dengan Kasir)
    const custRef = ref(database, getTenantPath('MasterData_Pelanggan'));
    const unsubCust = onValue(custRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        // Sembunyikan pelanggan "UMUM" dari daftar karena itu bawaan sistem Kasir
        const list = Object.keys(data).map(key => ({ id: key, ...data[key] })).filter(c => c.id !== 'UMUM');
        setCustomers(list);
      } else {
        setCustomers([]);
      }
    });

    // 2. Ambil Katalog Barang (Untuk dropdown pilih diskon produk)
    const catRef = ref(database, getTenantPath('MasterData_Barang'));
    const unsubCat = onValue(catRef, (snapshot) => {
       if (snapshot.exists()) setCatalog(Object.keys(snapshot.val()).map(k => ({ id: k, ...snapshot.val()[k] })));
    });

    return () => { unsubCust(); unsubCat(); };
  }, []);

  // Logika Pencarian dan Pengurutan
  const filteredCustomers = customers
    .filter(c => (c.nama||'').toLowerCase().includes(searchTerm.toLowerCase()) || (c.telepon||'').includes(searchTerm))
    .sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0));

  // 🚀 FUNGSI SIMPAN & EDIT PELANGGAN (KASTA MEMBER)
  const saveCustomer = async (form) => {
    try {
      const id = form.id || `CUST-${Date.now()}`;
      const payload = {
        ...form,
        id,
        nama: form.nama.toUpperCase(),
        updatedAt: serverTimestamp()
      };
      
      // Jika pelanggan baru, beri nilai default 0 agar tidak error
      if (!form.id) {
         payload.tglDaftar = serverTimestamp();
         payload.totalSpend = 0;
         payload.totalItems = 0;
         payload.totalHutang = 0;
         payload.poin = 0;
      }

      await update(ref(database, getTenantPath(`MasterData_Pelanggan/${id}`)), payload);
      setIsModalOpen(false);
      setEditingCustomer(null);
    } catch (err) { alert(err.message); }
  };

  // 🎁 FUNGSI SUNTIK DISKON KHUSUS PER PELANGGAN
  const saveCustomDiscount = async (custId, barangId, diskonPersen) => {
     try {
        await update(ref(database, getTenantPath(`MasterData_Pelanggan/${custId}/diskonKhusus`)), {
           [barangId]: Number(diskonPersen)
        });
        alert("Berhasil! Saat pelanggan ini beli barang tersebut, Kasir otomatis memotong harganya!");
     } catch (err) { alert(err.message); }
  };

  return { 
     filteredCustomers, searchTerm, setSearchTerm, sortBy, setSortBy, 
     isModalOpen, setIsModalOpen, editingCustomer, setEditingCustomer, saveCustomer,
     catalog, isDiscountModalOpen, setIsDiscountModalOpen, selectedCustomerForDiscount, setSelectedCustomerForDiscount, saveCustomDiscount
  };
};
