import React from 'react';

const LedgerTable = ({ data, type, onPay }) => {
  const formatIDR = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  return (
    <div className="space-y-4 pb-32">
      {data.map((item) => (
        <div key={item.id} className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-[2.5rem]">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-1">{item.tanggal}</p>
              <h3 className="text-md font-black text-white uppercase leading-none">{item.nama}</h3>
            </div>
            <div className="text-right">
              <p className="text-[7px] font-black text-zinc-500 uppercase mb-1">Sisa</p>
              <p className={`text-sm font-black ${type === 'Piutang' ? 'text-amber-500' : 'text-red-500'}`}>
                {formatIDR(item.total_tagihan - (item.total_bayar || 0))}
              </p>
            </div>
          </div>
          <button onClick={() => onPay(item.id)} className="w-full py-2 bg-zinc-800 text-[9px] font-black text-white rounded-full uppercase tracking-widest">
            Detail / Bayar
          </button>
        </div>
      ))}
    </div>
  );
};

export default LedgerTable;
