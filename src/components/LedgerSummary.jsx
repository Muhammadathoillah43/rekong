import React from 'react';

const LedgerSummary = ({ totalPiutang, totalHutang, activeTab }) => {
  const formatIDR = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  return (
    <div className="grid grid-cols-2 gap-4 mb-8">
      <div className={`p-4 rounded-3xl border transition-all ${activeTab === 'piutang' ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900/30'}`}>
        <p className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-1 italic">Total Piutang</p>
        <p className="text-lg font-black text-amber-500 leading-none">{formatIDR(totalPiutang)}</p>
      </div>
      <div className={`p-4 rounded-3xl border transition-all ${activeTab === 'hutang' ? 'border-red-500 bg-red-500/10' : 'border-zinc-800 bg-zinc-900/30'}`}>
        <p className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-1 italic">Total Hutang</p>
        <p className="text-lg font-black text-red-500 leading-none">{formatIDR(totalHutang)}</p>
      </div>
    </div>
  );
};

export default LedgerSummary;
