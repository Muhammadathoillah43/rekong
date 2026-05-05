import React from 'react';
import { TrendUp, TrendDown, Scales } from 'phosphor-react';

const TaxStats = ({ input, output }) => {
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  const netTax = output - input;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-[2rem] shadow-xl">
        <div className="flex items-center gap-3 text-emerald-500 mb-2">
          <TrendDown size={20} weight="bold" />
          <p className="text-[9px] font-black uppercase tracking-widest">PPN Masukan (Input)</p>
        </div>
        <h2 className="text-2xl font-black text-white">{formatIDR(input)}</h2>
      </div>
      
      <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-[2rem] shadow-xl">
        <div className="flex items-center gap-3 text-red-500 mb-2">
          <TrendUp size={20} weight="bold" />
          <p className="text-[9px] font-black uppercase tracking-widest">PPN Keluaran (Output)</p>
        </div>
        <h2 className="text-2xl font-black text-white">{formatIDR(output)}</h2>
      </div>

      <div className="bg-zinc-950 border border-gold-500/20 p-6 rounded-[2rem] shadow-2xl bg-gradient-to-br from-gold-500/5 to-transparent">
        <div className="flex items-center gap-3 text-gold-500 mb-2">
          <Scales size={20} weight="fill" />
          <p className="text-[9px] font-black uppercase tracking-widest text-gold-500/60">Pajak Netto (DJP)</p>
        </div>
        <h2 className="text-2xl font-black text-gold-500">{formatIDR(netTax < 0 ? 0 : netTax)}</h2>
      </div>
    </div>
  );
};
export default TaxStats;
