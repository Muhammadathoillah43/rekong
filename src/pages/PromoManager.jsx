import React from 'react';
import { usePromo } from '../hooks/usePromo';
import { usePermission } from '../hooks/usePermission'; // 🛡️ SENSOR CCTV
import PromoList from '../components/PromoList';
import PromoFormSheet from '../components/PromoFormSheet';
import DeniedUI from '../components/DeniedUI';
import { MagnifyingGlass, Plus } from 'phosphor-react';

const PromoManager = ({ userRole }) => {
  const logic = usePromo();
  const perms = usePermission(userRole, 'promo'); // 🛡️ AMBIL IZIN PROMO

  if (!perms.read && !perms.loading) return <DeniedUI module="Marketing & Promo" />;

  return (
    <div className="w-full">
      
      {/* 🔍 SEARCH BAR (Nempel di bawah Global Header) */}
      <div className="p-4 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-20 border-b border-zinc-900 flex flex-col gap-3">
        <div className="flex justify-between items-center px-1">
           <span className="text-[8px] font-black text-rose-500 uppercase tracking-[0.3em]">Campaign Engine V8</span>
           <div className="flex items-center gap-1.5 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
              <div className="w-1 h-1 bg-rose-500 rounded-full animate-ping"></div>
              <span className="text-[7px] font-black text-rose-500 uppercase">Monitoring</span>
           </div>
        </div>
        <div className="relative">
          <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={16} weight="bold" />
          <input 
            type="text" placeholder="CARI KAMPANYE..." 
            value={logic.searchTerm} onChange={(e) => logic.setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 py-3 pl-11 pr-4 rounded-xl text-white outline-none focus:border-rose-500 text-[10px] font-black uppercase shadow-inner" 
          />
        </div>
      </div>

      {/* 📦 LIST PROMO */}
      <div className="p-4">
         <PromoList logic={logic} perms={perms} />
      </div>

      {/* 🛡️ IZIN CREATE: Tombol buat promo hanya muncul jika diizinkan */}
      {perms.create && (
        <button 
           onClick={() => { logic.setSelectedPromo(null); logic.setIsFormOpen(true); }}
           className="fixed bottom-10 right-6 w-14 h-14 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(244,63,94,0.4)] z-40 active:scale-90 transition-all border-4 border-zinc-950"
        >
           <Plus weight="bold" size={28} />
        </button>
      )}

      {/* 🗂️ MODAL FORM */}
      {logic.isFormOpen && <PromoFormSheet logic={logic} />}

    </div>
  );
};

export default PromoManager;
