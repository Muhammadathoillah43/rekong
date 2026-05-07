import React from 'react';
import { usePesananTO } from '../hooks/usePesananTO';
import { usePermission } from '../hooks/usePermission'; //  SENSOR CCTV
import TOList from '../components/TOList';
import TODetail from '../components/TODetail';
import DeniedUI from '../components/DeniedUI';
import { Headset } from 'phosphor-react';

const PesananTO = ({ userRole }) => {
  const logic = usePesananTO();
  const perms = usePermission(userRole, 'pesanan_to'); //  CEK IZIN

  if (!perms.read && !perms.loading) return <DeniedUI module="Otorisasi Pesanan TO" />;

  return (
    <div className="w-full h-full bg-zinc-950 flex flex-col relative overflow-hidden">
      
      {/*  SUB-HEADER COMMAND CENTER */}
      <div className="shrink-0 p-5 flex justify-between items-center border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-xl z-10 sticky top-0">
         <div>
            <h1 className="text-xl font-black text-white italic tracking-tighter">ORDER<span className="text-amber-500">HUB</span></h1>
            <p className="text-[7px] font-black text-zinc-500 uppercase tracking-[0.3em] mt-1">Field Sales Authorization</p>
         </div>
         <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-inner">
            <Headset weight="fill" size={20} />
         </div>
      </div>

      {/*  SPLIT SCREEN RESPONSIVE */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
         {/* KIRI: DAFTAR DRAFT */}
         <div className={`w-full md:w-1/3 flex flex-col border-r border-zinc-900 bg-zinc-950 ${logic.selectedOrder ? 'hidden md:flex' : 'flex'}`}>
            <div className="shrink-0 p-4 border-b border-zinc-900 bg-zinc-900/30 flex justify-between items-center">
               <h3 className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Antrean Review</h3>
               <span className="bg-amber-500 text-black px-2 py-0.5 rounded-full text-[8px] font-black">{logic.orders.length}</span>
            </div>
            <TOList {...logic} />
         </div>

         {/* KANAN: DETAIL & EKSEKUSI */}
         <div className={`w-full md:flex-1 flex flex-col bg-zinc-950 ${!logic.selectedOrder ? 'hidden md:flex' : 'flex animate-in slide-in-from-right-8'}`}>
            {logic.selectedOrder && (
               <div className="md:hidden shrink-0 p-4 border-b border-zinc-900 bg-zinc-900/50">
                  <button onClick={() => logic.setSelectedOrder(null)} className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-1 active:scale-95 transition-transform">
                     &larr; KEMBALI KE ANTRIAN
                  </button>
               </div>
            )}
            {/*  Kirim izin (perms) ke Detail agar tombol Approve/Reject bisa dikunci */}
            <TODetail {...logic} perms={perms} />
         </div>
      </div>
    </div>
  );
};

export default PesananTO;
