import React from 'react';

const Sidebar = ({ filteredMenus, activeMenu, setActiveMenu, userData, userRole, onSignOut }) => {
  return (
    <aside className="hidden lg:flex w-72 flex-col bg-zinc-950 border-r border-zinc-900 relative z-20 shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
      {/* Header Profil */}
      <div className="p-8 border-b border-zinc-900/50 bg-gradient-to-b from-zinc-900/40 to-transparent relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl"></div>
        <h1 className="text-2xl font-black italic tracking-tighter text-amber-500 uppercase drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]">Obsidian</h1>
        <div className="mt-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center shadow-inner">
            <span className="text-lg font-black text-white">{userData?.nama?.charAt(0) || 'M'}</span>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest truncate w-32">{userData?.nama || "MASTER"}</h3>
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mt-1">{userRole}</p>
          </div>
        </div>
      </div>

      {/* List Menu */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-hide">
        {filteredMenus.map((cat, idx) => (
          <div key={idx}>
            <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em] mb-4 pl-4">{cat.category}</p>
            <div className="space-y-1">
              {cat.items.map(item => (
                <button 
                  key={item.id}
                  onClick={() => setActiveMenu(item.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeMenu === item.id 
                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]' 
                    : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  {activeMenu === item.id && <div className="w-1.5 h-1.5 bg-amber-500 rounded-full shadow-[0_0_8px_#f59e0b]"></div>}
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Tombol Logout */}
      <div className="p-6 border-t border-zinc-900">
        <button onClick={onSignOut} className="w-full py-4 bg-red-950/10 border border-red-900/20 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-red-600 hover:text-white transition-all shadow-lg active:scale-95">
          Terminate Connection
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
