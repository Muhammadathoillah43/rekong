import React, { useRef, useState } from 'react';
import { useKasir } from '../hooks/useKasir';
import { usePermission } from '../hooks/usePermission'; //  SENSOR CCTV
import KasirCatalog from '../components/KasirCatalog';
import KasirCart from '../components/KasirCart';
import DeniedUI from '../components/DeniedUI';

const Kasir = ({ userRole }) => {
  const logic = useKasir();
  const perms = usePermission(userRole, 'pos'); //  AMBIL IZIN KASIR
  const cartIconRef = useRef(null);
  const [flyingItems, setFlyingItems] = useState([]);

  // 1. SINKRONISASI KEAMANAN (Banting Pintu jika tidak diizinkan)
  if (!perms.read && !perms.loading) return <DeniedUI module="Terminal Kasir (POS)" />;

  const handleFlyAnimation = (e, item, variant) => {
     logic.addToCart(item, variant);
     const rect = e.currentTarget.getBoundingClientRect();
     const endRect = cartIconRef.current?.getBoundingClientRect() || { left: window.innerWidth / 2, top: 0 };
     
     const id = Date.now() + Math.random();
     setFlyingItems(prev => [...prev, { 
        id, 
        startX: rect.left, 
        startY: rect.top, 
        endX: endRect.left, 
        endY: endRect.top, 
        item, 
        variant 
     }]);
     setTimeout(() => setFlyingItems(prev => prev.filter(f => f.id !== id)), 800); 
  };

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950 relative overflow-hidden">
      
      {/*  EFEK VISUAL MELAYANG (FLYING ITEMS) */}
      {flyingItems.map(f => (
        <div key={f.id} className="fixed z-[9999] pointer-events-none transition-all duration-[800ms] ease-in-out" style={{ left: f.startX, top: f.startY, transform: `translate(${f.endX - f.startX}px, ${f.endY - f.startY}px) scale(0.1) rotate(15deg)`, opacity: 0.8 }}>
           <div className="bg-amber-500 px-4 py-2 rounded-xl shadow-[0_0_30px_rgba(245,158,11,0.8)] border-2 border-white">
              <span className="text-[10px] font-black text-black uppercase">{f.item.nama}</span>
           </div>
        </div>
      ))}

      {/*  LOGIKA PERPINDAHAN TAB (CATALOG VS CART) */}
      {logic.activeTab === 'CATALOG' ? (
        <KasirCatalog 
          logic={logic} 
          cartIconRef={cartIconRef} 
          onFly={handleFlyAnimation} 
          perms={perms} //  Kirim izin ke katalog
        />
      ) : (
        <KasirCart 
          logic={logic} 
          totals={logic.calculateTotals()} 
          perms={perms} //  Kirim izin ke keranjang untuk tombol Bayar
        />
      )}

    </div>
  );
};

//  BARIS KERAMAT PENYELAMAT:
export default Kasir;
