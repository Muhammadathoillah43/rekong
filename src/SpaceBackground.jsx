import React from 'react';
import { FlyingSaucer, Satellite } from 'phosphor-react';

const SpaceBackground = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden space-stars bg-black">
      
      {/* 🌌 EFEK NEBULA (GUGUSAN BINTANG EMAS & BIRU GELAP) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-500/10 rounded-full blur-[120px] mix-blend-screen"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] bg-indigo-900/10 rounded-full blur-[150px] mix-blend-screen"></div>

      {/* ☄️ METEOR SHOWER */}
      <div className="meteor-fire" style={{ top: '10%', right: '10%', animationDelay: '0s' }}></div>
      <div className="meteor-fire" style={{ top: '40%', right: '30%', animationDelay: '4s', transform: 'rotate(-45deg) scale(0.7)' }}></div>

      {/* 🛸 UFO EMAS (Upgraded to Phosphor React) */}
      <div className="ufo-fly absolute">
        <FlyingSaucer 
          weight="fill" 
          size={64} 
          className="text-amber-500/80 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
        />
      </div>

      {/* 🛰️ SATELIT (Upgraded to Phosphor React) */}
      <div className="satellite-orbit absolute">
        <Satellite 
          weight="fill" 
          size={48} 
          className="text-zinc-600/40" 
        />
      </div>

      {/* 🕳️ BLACK HOLE GRADIENT (Vignette Penutup Bawah) */}
      <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-black via-zinc-950/80 to-transparent"></div>
    </div>
  );
};

export default SpaceBackground;
