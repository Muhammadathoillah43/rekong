import { Plus, CheckCircle, Warning } from 'phosphor-react';
import InfiniteScrollGrid from './common/InfiniteScrollGrid';
import LoadingSpinner from './common/LoadingSpinner';
import { filterByNameOrSku } from '../utils/search';

const TransferPicker = ({ logic }) => {
  if (!logic || !logic.barangList) {
    return <LoadingSpinner color="amber" />;
  }

  const filtered = filterByNameOrSku(logic.barangList, logic.searchPicker);

  return (
    <InfiniteScrollGrid items={filtered}>
      {(displayedItems) =>
        displayedItems.map((b) => {
          const isAdded = logic.cart.some(x => x.id === b.id);
          const stokNum = Number(b.stokGudang) || 0;
          const isHabis = stokNum <= 0;
          
          return (
            <div 
              key={b.id} 
              onClick={() => { 
                if(!isHabis) {
                  if (isAdded) {
                    logic.setCart(logic.cart.filter(x => x.id !== b.id));
                  } else {
                    logic.addToCart(b);
                  }
                }
              }} 
              className={`relative h-44 rounded-[2.5rem] border transition-all duration-500 cursor-pointer group active:scale-90 overflow-hidden
                ${isAdded 
                   ? 'bg-amber-500 border-amber-400 shadow-[0_15px_40px_rgba(245,158,11,0.3)]' 
                   : 'bg-zinc-950 border-zinc-800 hover:border-amber-500/50 shadow-xl shadow-black'
                } ${isHabis ? 'opacity-40 grayscale pointer-events-none' : ''}`}
            >
               <div className={`absolute top-4 left-4 text-[7px] font-black tracking-widest px-2 py-0.5 rounded-full z-10
                  ${isAdded ? 'bg-black/20 text-black' : 'bg-zinc-900 text-zinc-500'}`}>
                  {b.sku}
               </div>

               <div className={`absolute -bottom-10 -left-10 w-24 h-24 rounded-full blur-[40px] opacity-10 transition-all duration-500 group-hover:opacity-30 ${isAdded ? 'bg-black' : 'bg-amber-500'}`}></div>

               <div className="p-5 flex flex-col justify-between h-full relative z-10">
                  <div className="mt-4">
                    <h3 className={`text-[10px] font-black uppercase leading-tight line-clamp-2 transition-colors duration-300 ${isAdded ? 'text-black' : 'text-white group-hover:text-amber-500'}`}>
                       {b.nama}
                    </h3>
                  </div>

                  <div className="flex justify-between items-end border-t border-black/10 group-hover:border-amber-500/20 pt-3">
                     <div className="flex flex-col">
                        <span className={`text-[6px] font-black uppercase tracking-widest ${isAdded ? 'text-black/60' : 'text-zinc-500'}`}>Stock Vault</span>
                        <span className={`text-sm font-black tracking-tighter ${isAdded ? 'text-black' : 'text-amber-500'}`}>
                           {stokNum} <span className="text-[7px] font-bold">PCS</span>
                        </span>
                     </div>

                     <div className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-lg border-2
                        ${isAdded 
                           ? 'bg-black text-amber-500 border-black animate-in zoom-in-50' 
                           : 'bg-zinc-900 text-zinc-500 border-zinc-800 group-hover:bg-amber-500 group-hover:text-black group-hover:border-amber-400'
                        }`}
                     >
                        {isAdded ? <CheckCircle size={20} weight="fill" /> : <Plus size={18} weight="bold" />}
                     </div>
                  </div>
               </div>

               {isHabis && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-4">
                     <div className="bg-red-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1">
                        <Warning size={12} weight="fill"/> Kosong
                     </div>
                  </div>
               )}
            </div>
          );
        })
      }
    </InfiniteScrollGrid>
  );
};

export default TransferPicker;
