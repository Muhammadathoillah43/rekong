import React from 'react';
import { useTax } from '../hooks/useTax';
import TaxStats from '../components/TaxStats';
import { ShieldCheck, Info } from 'phosphor-react';

const Tax = () => {
  const { inputVAT, outputVAT } = useTax();

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase flex items-center gap-3">
            Tax & Compliance <ShieldCheck size={32} className="text-gold-500" weight="fill" />
          </h1>
          <p className="text-[10px] text-zinc-500 font-bold tracking-[0.3em] uppercase">Real-time VAT Reconciliation System</p>
        </div>
        <div className="bg-gold-500/10 border border-gold-500/20 p-3 rounded-2xl flex items-center gap-3">
          <Info size={20} className="text-gold-500" />
          <p className="text-[9px] text-zinc-400 font-bold max-w-[200px]">PPN 11% dihitung otomatis berdasarkan total transaksi pengadaan dan penjualan.</p>
        </div>
      </div>

      <TaxStats input={inputVAT} output={outputVAT} />

      <div className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-10 text-center space-y-4">
         <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-2xl mx-auto flex items-center justify-center">
            <ShieldCheck size={32} className="text-zinc-700" />
         </div>
         <h3 className="text-zinc-500 font-black uppercase text-xs tracking-widest">Compliance Status: ACTIVE</h3>
         <p className="text-zinc-700 text-[10px] font-bold italic">Sistem Obsidian Market telah mengamankan data audit pajak Anda sesuai regulasi DJP Indonesia.</p>
      </div>
    </div>
  );
};
export default Tax;
