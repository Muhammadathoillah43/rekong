import React, { useState, useRef } from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children, userData, userRole, filteredMenus, activeMenu, setActiveMenu, onSignOut, hideBottomNav }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 🚀 STATE UNTUK ANIMASI GESER (SWIPE) LACI MENU
  const [dragY, setDragY] = useState(0);
  const isDragging = useRef(false);
  const startY = useRef(0);

  // 🚀 LOGIKA PENDETEKSI JARI
  const handleStart = (clientY) => {
    startY.current = clientY;
    isDragging.current = true;
  };

  const handleMove = (clientY) => {
    if (!isDragging.current) return;
    const diff = clientY - startY.current;
    
    // Hanya izinkan ditarik ke BAWAH
    if (diff > 0) setDragY(diff);
  };

  const handleEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;

    // Jika ditarik lebih dari 100px ke bawah -> TUTUP MENU!
    if (dragY > 100) {
      setIsMobileMenuOpen(false);
      setTimeout(() => setDragY(0), 300); // Reset posisi setelah animasi tutup
    } else {
      // Jika ditarik nanggung -> Kembali mengkaret ke atas (Snap Back)
      setDragY(0);
    }
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans overflow-hidden selection:bg-amber-500/30">
      
      {/* SIDEBAR PC (Milik Bapak) */}
      <Sidebar 
        filteredMenus={filteredMenus}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        userData={userData}
        userRole={userRole}
        onSignOut={onSignOut}
      />

      {/* AREA UTAMA */}
      <main className={`flex-1 flex flex-col relative h-full overflow-hidden bg-black ${hideBottomNav ? 'pb-0' : 'pb-24 lg:pb-0'}`}>
        <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-amber-500/5 rounded-full blur-[150px] pointer-events-none"></div>

        {/* HEADER MOBILE - Hanya muncul di Dashboard */}
        {!hideBottomNav && (
          <header className="flex lg:hidden justify-between items-center p-6 border-b border-zinc-900/50 bg-zinc-950/80 backdrop-blur-md relative z-20">
            <div>
              <h1 className="text-lg font-black italic tracking-tighter text-amber-500 uppercase">Obsidian</h1>
              <p className="text-[7px] font-black text-zinc-500 uppercase tracking-widest">{userRole} MODE</p>
            </div>
            <div className="w-8 h-8 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></div>
            </div>
          </header>
        )}

        {/* KONTEN */}
        <div className={`flex-1 overflow-y-auto relative z-10 scrollbar-hide ${hideBottomNav ? 'p-0' : 'p-6'}`}>
          <div className={`${hideBottomNav ? 'max-w-none pt-0' : 'max-w-lg mx-auto lg:max-w-4xl pt-4'}`}>
            {children}
          </div>
        </div>
      </main>

      {/* BOTTOM NAV MOBILE MILIK BAPAK */}
      {!hideBottomNav && (
        <nav className="lg:hidden fixed bottom-0 left-0 w-full h-20 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-900 z-50 flex justify-around items-center px-4 animate-in slide-in-from-bottom duration-300">
           <button onClick={() => setActiveMenu('dashboard')} className={`flex flex-col items-center gap-1.5 w-16 transition-all ${activeMenu === 'dashboard' ? 'text-amber-500' : 'text-zinc-500'}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${activeMenu === 'dashboard' ? 'bg-amber-500/20 shadow-inner' : ''}`}>
                <span className="font-black text-sm uppercase">H</span>
              </div>
           </button>

           <button 
             onClick={() => setActiveMenu(userRole === 'SALES' ? 'tas_sales' : 'pos')} 
             className="relative -top-5 flex flex-col items-center active:scale-90 transition-all"
           >
              <div className="w-16 h-16 rounded-[2rem] bg-amber-500 flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.4)] border-4 border-black">
                <span className="font-black text-black italic text-lg">{userRole === 'SALES' ? 'TAS' : 'POS'}</span>
              </div>
           </button>

           <button onClick={() => setIsMobileMenuOpen(true)} className="flex flex-col items-center gap-1.5 w-16 text-zinc-500 hover:text-amber-500 transition-colors">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center">
                <div className="space-y-1">
                  <div className="w-5 h-0.5 bg-current rounded-full"></div>
                  <div className="w-3 h-0.5 bg-current rounded-full"></div>
                  <div className="w-5 h-0.5 bg-current rounded-full"></div>
                </div>
              </div>
           </button>
        </nav>
      )}

      {/* 🚀 MOBILE DRAWER (LACI MENU DENGAN EFEK SWIPE) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[100]">
          {/* Latar Hitam Transparan */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300" 
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
          
          {/* Laci Utama */}
          <div 
            className="absolute bottom-0 left-0 w-full h-[85vh] bg-zinc-950 rounded-t-[3rem] border-t border-zinc-800 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300"
            style={{
              // Lempar ke bawah mengikuti jari
              transform: `translateY(${dragY}px)`,
              transition: isDragging.current ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
            }}
          >
            
            {/* 🚀 AREA GRIP (UNTUK DITARIK JARI) */}
            <div 
              className="w-full flex flex-col items-center pt-6 pb-4 cursor-grab active:cursor-grabbing z-10"
              onTouchStart={(e) => handleStart(e.touches[0].clientY)}
              onTouchMove={(e) => handleMove(e.touches[0].clientY)}
              onTouchEnd={handleEnd}
              onMouseDown={(e) => handleStart(e.clientY)}
              onMouseMove={(e) => handleMove(e.clientY)}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
            >
              <div className={`w-16 h-1.5 rounded-full transition-colors ${dragY > 50 ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-zinc-800'}`}></div>
              <p className={`text-[8px] font-black uppercase tracking-[0.3em] mt-3 transition-colors ${dragY > 50 ? 'text-amber-500' : 'text-zinc-600'}`}>
                {dragY > 100 ? 'LEPAS UNTUK MENUTUP' : 'TARIK KE BAWAH'}
              </p>
            </div>

            {/* KONTEN MENU BAPAK */}
            <div className="flex-1 overflow-y-auto px-6 pb-24 scrollbar-hide">
              {filteredMenus.map((cat, idx) => (
                <div key={idx} className="mb-8">
                  <p className="text-[8px] font-black text-amber-600 uppercase tracking-[0.5em] mb-4">{cat.category}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {cat.items.map(item => (
                      <button 
                        key={item.id}
                        onClick={() => { 
                          setActiveMenu(item.id); 
                          setIsMobileMenuOpen(false); 
                        }}
                        className={`text-left p-4 rounded-3xl border transition-all flex flex-col gap-2 ${
                          activeMenu === item.id ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-inner' : 'bg-zinc-900/50 border-zinc-800/50 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span className="text-[9px] font-black uppercase tracking-widest truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              
              <button 
                onClick={onSignOut} 
                className="w-full mt-4 py-5 bg-red-950/20 border border-red-900/30 text-red-500 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] active:scale-95 transition-all shadow-lg"
              >
                Terminate Connection
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
