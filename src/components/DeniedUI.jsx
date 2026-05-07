import React from 'react';
import { WarningCircle } from 'phosphor-react';

const DeniedUI = ({ module }) => (
  <div className="flex flex-col items-center justify-center py-32 px-10 text-center bg-zinc-950 h-full">
    <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center border border-red-500/20 mb-6 animate-pulse">
       <WarningCircle size={40} weight="fill" className="text-red-500" />
    </div>
    <h2 className="text-white font-black uppercase tracking-widest text-sm italic">Access Denied</h2>
    <p className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] mt-4 leading-relaxed">
       Role Anda tidak memiliki otorisasi untuk <br/> mengakses modul <span className="text-red-500">{module}</span>.
    </p>
  </div>
);

export default DeniedUI;
