import React, { useState, useEffect } from 'react';
import { usePelanggan } from '../hooks/usePelanggan';
import CustomerList from '../components/CustomerList';
import CustomerForm from '../components/CustomerForm';
import { UserPlus, MagnifyingGlass, Tag, X, Funnel, WarningCircle } from 'phosphor-react';
import { usePermission } from '../hooks/usePermission';

const Pelanggan = ({ userRole }) => {
  const logic = usePelanggan();
  const perms = usePermission(userRole, 'pelanggan');

  const [selectedBarangId, setSelectedBarangId] = useState('');
  const [diskonPersen, setDiskonPersen] = useState('');
  
  // 🚀 SUNTIKAN BARU: DYNAMIC DELAY (Waktu Tunggu Anti-Berkedip)
  const [showDenied, setShowDenied] = useState(false);

    useEffect(() => {
     let timer;
     // Jika hak akses masih FALSE, kita sabar menunggu maksimal 8 detik.
     if (!perms.read) {
        timer = setTimeout(() => {
           setShowDenied(true); // Banting pintu HANYA jika lewat 8 detik!
        }, 8000); // 👈 UBAH ANGKA 3000 MENJADI 8000 DI SINI
     } else {
        setShowDenied(false);
     }
     return () => clearTimeout(timer);
  }, [perms.read]);

  const handleApplyDiscount = (e) => {
     e.preventDefault();
     if(!selectedBarangId || !diskonPersen) return;
     logic.saveCustomDiscount(logic.selectedCustomerForDiscount.id, selectedBarangId, diskonPersen);
     logic.setIsDiscountModalOpen(false);
  };

  // 🚀 1. TAMPILKAN LOADING (Jika data ditarik, ATAU Firebase belum memberikan izin dan waktu belum habis)
  if (logic.isLoading || !userRole || (!perms.read && !showDenied)) {
     return (
        <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center bg-zinc-950">
           <div className="w-10 h-10 border-4 border-zinc-800 border-t-amber-500 rounded-full animate-spin mb-4"></div>
           <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-4">Sinkronisasi Akses VIP...</p>
        </div>
     );
  }

  // 🚀 2. BANTING PINTU (Hanya tampil jika sudah ditunggu 3 detik dan hasilnya memang dilarang)
  if (showDenied && !perms.read) {
     return (
        <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center bg-zinc-950">
           <WarningCircle size={60} weight="duotone" className="text-red-500 mb-4 animate-pulse" />
           <h1 className="text-white font-black uppercase tracking-widest">Akses Diblokir</h1>
           <p className="text-zinc-500 text-[10px] mt-2 uppercase tracking-widest">Sistem menolak Kredensial Anda.</p>
        </div>
     );
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 pb-24">
      
      {/* HEADER */}
      <div className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-900 pt-4 pb-4 px-4 flex flex-col gap-4 shadow-sm">
        <div className="flex justify-between items-center">
           <div>
              <h1 className="text-xl font-black text-amber-500 uppercase tracking-widest leading-none">Buku CRM</h1>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Manajemen Pelanggan & Diskon</p>
           </div>
           <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1.5">
              <Funnel size={14} className="text-zinc-400" />
              <select className="bg-transparent text-amber-500 text-[9px] font-black uppercase tracking-widest outline-none cursor-pointer appearance-none" onChange={(e) => logic.setSortBy(e.target.value)}>
                <option value="totalSpend">Terbesar</option>
                <option value="totalHutang">Hutang</option>
                <option value="poin">Poin VIP</option>
              </select>
           </div>
        </div>

        <div className="relative">
          <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} weight="bold" />
          <input type="text" placeholder="CARI NAMA ATAU WHATSAPP..." className="w-full bg-zinc-900 border border-zinc-800 py-3.5 pl-11 pr-4 rounded-2xl text-white outline-none focus:border-amber-500 text-[10px] font-bold uppercase tracking-widest shadow-inner placeholder:text-zinc-600" onChange={(e) => logic.setSearchTerm(e.target.value)} />
        </div>
      </div>

      {/* LIST PELANGGAN */}
      <div className="p-4">
         <CustomerList 
            customers={logic.filteredCustomers} 
            perms={perms} 
            onEdit={(cust) => { logic.setEditingCustomer(cust); logic.setIsModalOpen(true); }}
            onSetDiscount={(cust) => { logic.setSelectedCustomerForDiscount(cust); logic.setIsDiscountModalOpen(true); }}
         />
      </div>

      {/* TOMBOL TAMBAH DESKTOP & MOBILE */}
      {perms.create && (
         <>
         <button 
            onClick={() => { logic.setEditingCustomer(null); logic.setIsModalOpen(true); }} 
            className="fixed bottom-6 right-6 w-14 h-14 bg-amber-500 text-black rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.4)] z-40 active:scale-90 transition-transform md:hidden"
         >
            <UserPlus weight="fill" size={24} />
         </button>
         <div className="hidden md:flex fixed bottom-6 right-8 z-40">
            <button onClick={() => { logic.setEditingCustomer(null); logic.setIsModalOpen(true); }} className="bg-amber-500 text-black px-6 py-4 rounded-full font-black uppercase text-xs tracking-widest flex items-center gap-2 shadow-[0_10px_30px_rgba(245,158,11,0.4)] hover:scale-105 transition-all">
               <UserPlus weight="fill" size={20} /> Daftarkan Pelanggan
            </button>
         </div>
         </>
      )}
      
      {/* MODAL FORM */}
      {logic.isModalOpen && (
         <CustomerForm 
            initialData={logic.editingCustomer}
            onClose={() => logic.setIsModalOpen(false)} 
            onSave={logic.saveCustomer} 
         />
      )}

      {/* MODAL DISKON */}
      {logic.isDiscountModalOpen && perms.update && (
         <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-md bg-zinc-950 border-t-2 border-x-2 sm:border-2 border-amber-500/50 rounded-t-3xl sm:rounded-3xl p-6 shadow-[0_-20px_50px_rgba(245,158,11,0.15)] animate-in slide-in-from-bottom-full duration-300">
               <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6 sm:hidden"></div> 
               <div className="flex justify-between items-start mb-6">
                 <div>
                     <h2 className="text-white font-black text-base uppercase flex items-center gap-2"><Tag className="text-amber-500" weight="fill"/> Diskon Khusus</h2>
                 </div>
                 <button onClick={() => logic.setIsDiscountModalOpen(false)} className="text-zinc-500 hover:text-white bg-zinc-900 rounded-full p-1.5"><X size={20} weight="bold" /></button>
               </div>
               <form onSubmit={handleApplyDiscount} className="space-y-5 pb-safe">
                  <div>
                     <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2 ml-1">1. Pilih Barang Gudang</label>
                     <select required value={selectedBarangId} onChange={e=>setSelectedBarangId(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-white font-bold p-3.5 rounded-2xl outline-none focus:border-amber-500 text-xs appearance-none">
                        <option value="">-- KETUK UNTUK MEMILIH --</option>
                        {logic.catalog.map(b => <option key={b.id} value={b.id}>{b.nama} (Stok: {b.stokGudang})</option>)}
                     </select>
                  </div>
                  <div>
                     <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2 ml-1">2. Potongan Harga Khusus</label>
                     <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-2xl pr-4 focus-within:border-amber-500 transition-colors">
                        <input required type="number" inputMode="numeric" max="100" min="1" placeholder="Misal: 10" value={diskonPersen} onChange={e=>setDiskonPersen(e.target.value)} className="w-full bg-transparent text-white font-black p-3.5 outline-none text-xl placeholder:text-zinc-700" />
                        <span className="text-amber-500 font-black text-xl">%</span>
                     </div>
                  </div>
                  <button type="submit" className="w-full bg-amber-500 text-black py-4 mt-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center shadow-lg shadow-amber-500/20 active:scale-95 transition-transform">
                     Suntikkan Diskon
                  </button>
               </form>
            </div>
         </div>
      )}

    </div>
  );
};

export default Pelanggan;
