import React from 'react';
import { useEtalase } from '../hooks/useEtalase';
import { usePermission } from '../hooks/usePermission'; // 🛡️ SENSOR CCTV
import EtalaseCatalog from '../components/EtalaseCatalog';
import EtalaseReceiver from '../components/EtalaseReceiver';
import DeniedUI from '../components/DeniedUI';
import { MagnifyingGlass, Plus } from 'phosphor-react';

const Etalase = ({ userRole }) => {
  const logic = useEtalase();
  const perms = usePermission(userRole, 'etalase'); // 🛡️ AMBIL IZIN RAK TOKO

  // 1. Sinkronisasi Keamanan (Banting Pintu jika tidak diizinkan)
  if (!perms.read && !perms.loading) return <DeniedUI module="Etalase Toko" />;

  return (
    <div className="w-full">
      
      {/* 🔍 SEARCH BAR (Nempel di bawah Global Header) */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-10 border-b border-zinc-900">
         <div className="relative">
            <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} weight="bold" />
            <input 
               type="text" placeholder="CARI STOK DI RAK..." 
               value={logic.searchTerm} onChange={(e) => logic.setSearchTerm(e.target.value)}
               className="w-full bg-zinc-900 border border-zinc-800 py-3.5 pl-11 pr-4 rounded-2xl text-white outline-none focus:border-green-500 text-[10px] font-bold uppercase tracking-widest shadow-inner placeholder:text-zinc-700" 
            />
         </div>
      </div>

      {/* 📦 KATALOG RAK (Menampilkan stok fisik toko) */}
      <div className="p-4">
         <EtalaseCatalog logic={logic} perms={perms} />
      </div>

      {/* 🚀 IZIN UPDATE: FAB untuk terima barang (Mutasi Gudang -> Rak) */}
      {perms.update && (
        <button 
           onClick={() => logic.setIsReceiverOpen(true)}
           className="fixed bottom-10 right-6 w-14 h-14 bg-green-500 text-black rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(34,197,94,0.4)] z-40 active:scale-90 transition-all border-4 border-zinc-950"
        >
           <Plus weight="bold" size={28} />
        </button>
      )}

      {/* 🗂️ MODAL RECEIVER (Sistem Mutasi Barang) */}
      {logic.isReceiverOpen && <EtalaseReceiver logic={logic} />}
      
    </div>
  );
};

// 🚀 BARIS KERAMAT YANG TADI HILANG:
export default Etalase;
