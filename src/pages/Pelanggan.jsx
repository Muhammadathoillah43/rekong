import React, { useState } from 'react';
import { usePelanggan } from '../hooks/usePelanggan';
import { usePermission } from '../hooks/usePermission';
import CustomerList from '../components/CustomerList';
import CustomerForm from '../components/CustomerForm';
import DeniedUI from '../components/DeniedUI';
import { UserPlus, MagnifyingGlass, Tag, X, Funnel } from 'phosphor-react';

const Pelanggan = ({ userRole }) => {
  const logic = usePelanggan();
  const perms = usePermission(userRole, 'pelanggan'); //  SENSOR CCTV
  const [selectedBarangId, setSelectedBarangId] = useState('');
  const [diskonPersen, setDiskonPersen] = useState('');

  const handleApplyDiscount = (e) => {
     e.preventDefault();
     if(!selectedBarangId || !diskonPersen) return;
     logic.saveCustomDiscount(logic.selectedCustomerForDiscount.id, selectedBarangId, diskonPersen);
     logic.setIsDiscountModalOpen(false);
  };

  if (!perms.read && !perms.loading) return <DeniedUI module="Buku Pelanggan (CRM)" />;

  return (
    <div className="w-full">
      {/*  SEARCH & FILTER (Sticky di bawah Global Header) */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-30 flex flex-col gap-3 border-b border-zinc-900">
        <div className="flex justify-between items-center">
           <span className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.3em]">Customer Relation Management</span>
           <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1">
              <Funnel size={10} className="text-zinc-500" />
              <select className="bg-transparent text-amber-500 text-[8px] font-black uppercase outline-none" onChange={(e) => logic.setSortBy(e.target.value)}>
                <option value="totalSpend">KASTA SULTAN</option>
                <option value="totalHutang">BON TERBANYAK</option>
                <option value="poin">POIN TERBANYAK</option>
              </select>
           </div>
        </div>
        <div className="relative">
          <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={16} weight="bold" />
          <input type="text" placeholder="CARI NAMA / WHATSAPP..." className="w-full bg-zinc-900 border border-zinc-800 py-3 pl-11 pr-4 rounded-xl text-white outline-none focus:border-amber-500 text-[10px] font-black uppercase shadow-inner" onChange={(e) => logic.setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="p-4">
         <CustomerList 
            customers={logic.filteredCustomers} 
            perms={perms} 
            onEdit={(cust) => { logic.setEditingCustomer(cust); logic.setIsModalOpen(true); }}
            onSetDiscount={(cust) => { logic.setSelectedCustomerForDiscount(cust); logic.setIsDiscountModalOpen(true); }}
         />
      </div>

      {/*  IZIN CREATE: Hanya muncul jika Bapak izinkan */}
      {perms.create && (
        <button 
           onClick={() => { logic.setEditingCustomer(null); logic.setIsModalOpen(true); }} 
           className="fixed bottom-10 right-6 w-14 h-14 bg-amber-500 text-black rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.4)] z-[40] active:scale-90 transition-all"
        >
           <UserPlus weight="fill" size={24} />
        </button>
      )}
      
      {logic.isModalOpen && <CustomerForm initialData={logic.editingCustomer} onClose={() => logic.setIsModalOpen(false)} onSave={logic.saveCustomer} />}

      {/* MODAL DISKON VIP (Gaya Glassmorphism V8) */}
      {logic.isDiscountModalOpen && (
         <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10">
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-white font-black text-sm uppercase flex items-center gap-2"><Tag className="text-amber-500" weight="fill"/> Suntik Diskon VIP</h2>
                  <button onClick={() => logic.setIsDiscountModalOpen(false)} className="text-zinc-500 bg-zinc-900 rounded-full p-2"><X size={18} /></button>
               </div>
               <form onSubmit={handleApplyDiscount} className="space-y-6">
                  <div className="space-y-2">
                     <label className="text-[8px] font-black text-zinc-500 uppercase px-2">1. Pilih Barang</label>
                     <select required value={selectedBarangId} onChange={e=>setSelectedBarangId(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-white font-bold p-4 rounded-2xl outline-none focus:border-amber-500 text-xs">
                        <option value="">-- PILIH PRODUK --</option>
                        {logic.catalog.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[8px] font-black text-zinc-500 uppercase px-2">2. Persentase Potongan</label>
                     <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-2xl pr-5 focus-within:border-amber-500 transition-all">
                        <input required type="number" max="100" min="1" placeholder="0" value={diskonPersen} onChange={e=>setDiskonPersen(e.target.value)} className="w-full bg-transparent text-white font-black p-4 outline-none text-2xl" />
                        <span className="text-amber-500 font-black text-xl">%</span>
                     </div>
                  </div>
                  <button type="submit" className="w-full bg-amber-500 text-black py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95 transition-all">Kunci Diskon Kasir</button>
               </form>
            </div>
         </div>
      )}
    </div>
  );
};

export default Pelanggan;
