import React from 'react';

const Modal = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-10 text-center animate-in fade-in zoom-in">
      <div className="w-24 h-24 bg-amber-500/20 rounded-full flex items-center justify-center mb-6 border border-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.5)]">
         <span className="text-4xl text-amber-500 font-black">?</span>
      </div>
      <h1 className="text-3xl font-black text-amber-500 uppercase tracking-widest mb-4">MODE AMAN BERHASIL</h1>
      <p className="text-zinc-400 text-sm font-bold uppercase tracking-widest">Jika layar ini muncul, berarti App.jsx sudah benar. Error ada di import database Modal.</p>
    </div>
  );
};

export default Modal;
