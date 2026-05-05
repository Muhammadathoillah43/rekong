import React, { useRef, useState } from 'react';
import { useKasir } from '../hooks/useKasir';
import KasirCatalog from '../components/KasirCatalog';
import KasirCart from '../components/KasirCart';

const Kasir = () => {
  const logic = useKasir();
  const cartIconRef = useRef(null);
  const [flyingItems, setFlyingItems] = useState([]);

  const totals = logic.calculateTotals();

  const handleFlyAnimation = (e, item, variant) => {
     logic.addToCart(item, variant);
     const rect = e.currentTarget.getBoundingClientRect();
     const endRect = cartIconRef.current?.getBoundingClientRect() || { left: window.innerWidth / 2, top: 0 };
     
     const id = Date.now() + Math.random();
     const newItem = { id, startX: rect.left, startY: rect.top, endX: endRect.left, endY: endRect.top, item, variant };
     
     setFlyingItems(prev => [...prev, newItem]);
     setTimeout(() => setFlyingItems(prev => prev.filter(f => f.id !== id)), 800); 
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-zinc-950 relative overflow-hidden">
      
      {/*  EFEK VISUAL MELAYANG */}
      {flyingItems.map(f => (
        <div key={f.id} className="fixed z-[9999] pointer-events-none transition-all duration-[800ms] ease-in-out" style={{ left: f.startX, top: f.startY, transform: `translate(${f.endX - f.startX}px, ${f.endY - f.startY}px) scale(0.1) rotate(15deg)`, opacity: 0.8 }}>
           <div className="bg-amber-500 px-4 py-2 rounded-xl shadow-[0_0_30px_rgba(245,158,11,0.8)] flex flex-col items-center border-2 border-white">
              <span className="text-[12px] font-black text-black uppercase truncate max-w-[100px]">{f.item.nama}</span>
              <span className="text-[10px] font-black text-black/70">{f.variant}</span>
           </div>
        </div>
      ))}

      <KasirCatalog logic={logic} cartIconRef={cartIconRef} onFly={handleFlyAnimation} totals={totals} />
      <KasirCart logic={logic} totals={totals} />

    </div>
  );
};
export default Kasir;
