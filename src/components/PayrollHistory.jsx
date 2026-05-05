import React from 'react';
const PayrollHistory = ({ history }) => {
  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  return (
    <div className="bg-zinc-950/50 border border-zinc-900 rounded-[2rem] p-6 flex flex-col h-[400px]">
      <div className="mb-6"><h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Payroll Ledger</h3></div>
      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
        {history.map((log) => (
          <div key={log.id} className="bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-2xl flex justify-between items-center group">
            <div className="space-y-1"><p className="text-white font-black text-xs uppercase tracking-tighter">{log.nama}</p><p className="text-[8px] text-zinc-500 font-bold uppercase">{log.role}</p></div>
            <div className="text-right"><p className="text-gold-500 font-black text-xs">{formatIDR(log.total)}</p><p className="text-[7px] text-zinc-600 font-black uppercase">AUTHORIZED</p></div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default PayrollHistory;
