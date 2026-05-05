import React from 'react';

const WelcomeScreen = ({ userName, role }) => {
  return (
    <div className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Cahaya Belakang */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-yellow-500/10 rounded-full blur-[100px]"></div>
      
      <div className="relative z-10 flex flex-col items-center">
        {/* Logo OM Animasi */}
        <div className="animasi-logo relative mb-8">
          <div className="w-24 h-24 bg-zinc-900 border-2 border-yellow-500/40 rounded-[2rem] flex items-center justify-center shadow-[0_0_50px_rgba(234,179,8,0.2)]">
             <span className="text-4xl font-black text-yellow-500 italic">OM</span>
          </div>
        </div>

        {/* Teks Selamat Datang */}
        <div className="text-center space-y-2 animasi-teks">
          <p className="text-[9px] font-black text-yellow-600 uppercase tracking-[0.5em]">System Authorized</p>
          <h1 className="text-2xl font-black text-white uppercase tracking-widest">Selamat <span className="text-yellow-500">Datang</span></h1>
          <p className="text-lg font-bold text-white uppercase">{userName || "MASTER"}</p>
        </div>
      </div>

      {/* Progress Bar Bawah */}
      <div className="absolute bottom-20 w-40 h-[2px] bg-zinc-800 rounded-full overflow-hidden">
        <div className="h-full bg-yellow-500 animasi-progress"></div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
