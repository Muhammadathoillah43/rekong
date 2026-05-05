import React from 'react';
import { History } from 'phosphor-react';
const CapitalLog = ({ history }) => {
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  return (
    <div className="bg-zinc-950/50 border border-zinc-900 p-6 rounded-[2rem] flex flex-col h-[400px]">
      <div className="flex items-center gap-3 text-zinc-500 mb-6 font-black">
        <History size={20} />
        <h2 className="uppercase tracking-widest text-[10px]">Capital Ledger</h2>
      </div>
      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
        {history.map((log) => (
          <div key={log.id} className="border-l-2 border-gold-500 bg-zinc-900/20 p-4 rounded-r-xl flex justify-between items-center">
            <div><p className="text-gold-500 font-black text-sm">{formatIDR(log.nominal)}</p><p className="text-[8px] text-zinc-500 font-bold uppercase">{log.sumber}</p></div>
            <p className="text-[8px] text-zinc-700 font-black">{log.tanggal ? new Date(log.tanggal).toLocaleDateString('id-ID') : '...'}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
export default CapitalLog;
