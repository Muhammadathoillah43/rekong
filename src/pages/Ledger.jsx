import React, { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue } from 'firebase/database';

const Ledger = () => {
  const [activeTab, setActiveTab] = useState('Piutang');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // LOGIKA BYPASS: Agar tidak perlu import getTenantPath
  const companyCode = localStorage.getItem('company_code') || 'rekong-e0790';

  useEffect(() => {
    setLoading(true);
    // Path langsung ke jantung database
    const dbRef = ref(database, `Tenants/${companyCode}/Ledger/${activeTab}`);
    
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const result = [];
      let totalTagihan = 0;
      if (snapshot.exists()) {
        Object.entries(snapshot.val()).forEach(([id, val]) => {
          result.push({ id, ...val });
          totalTagihan += (Number(val.total_tagihan) - (Number(val.total_bayar) || 0));
        });
      }
      setData(result.reverse());
      setTotal(totalTagihan);
      setLoading(false);
    }, (error) => {
      console.error("Firebase Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeTab, companyCode]);

  const formatIDR = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  return (
    <div className="p-4 md:p-8 min-h-screen bg-zinc-950 text-zinc-300">
      <div className="mb-8 pt-4">
        <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase leading-none">Finance Ledger</h1>
        <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.5em] mt-2 italic">Arus Kas Tempo</p>
      </div>

      {/* BOX TOTAL */}
      <div className={`p-6 rounded-[2.5rem] border ${activeTab === 'Piutang' ? 'border-amber-500/30 bg-amber-500/5' : 'border-red-500/30 bg-red-500/5'} mb-8 transition-all`}>
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">Total {activeTab}</p>
        <h2 className={`text-4xl font-black ${activeTab === 'Piutang' ? 'text-amber-500' : 'text-red-500'}`}>{formatIDR(total)}</h2>
      </div>

      {/* TOMBOL TAB */}
      <div className="flex bg-zinc-900 p-1.5 rounded-[2rem] mb-8 border border-zinc-800 shadow-inner">
        <button 
          onClick={() => setActiveTab('Piutang')}
          className={`flex-1 py-4 rounded-[1.7rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'Piutang' ? 'bg-zinc-800 text-amber-500 shadow-xl' : 'text-zinc-600'}`}
        >
          Piutang
        </button>
        <button 
          onClick={() => setActiveTab('Hutang')}
          className={`flex-1 py-4 rounded-[1.7rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'Hutang' ? 'bg-zinc-800 text-red-500 shadow-xl' : 'text-zinc-600'}`}
        >
          Hutang
        </button>
      </div>

      {/* DAFTAR TRANSAKSI */}
      <div className="space-y-4 pb-32">
        {loading ? (
          <div className="text-center py-10 animate-pulse text-[10px] font-black tracking-[0.3em]">SYNCHRONIZING...</div>
        ) : data.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-zinc-800 rounded-[3rem] text-zinc-600 italic text-xs uppercase tracking-widest">
            Belum Ada Data {activeTab}
          </div>
        ) : data.map((item) => (
          <div key={item.id} className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-[2.5rem] hover:border-zinc-700 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-1">{item.tanggal}</p>
                <h3 className="text-lg font-black text-white uppercase leading-tight">{item.nama}</h3>
              </div>
              <div className="text-right">
                <p className="text-[7px] font-black text-zinc-500 uppercase mb-1">Sisa</p>
                <p className={`text-md font-black ${activeTab === 'Piutang' ? 'text-amber-500' : 'text-red-500'}`}>
                  {formatIDR(item.total_tagihan - (item.total_bayar || 0))}
                </p>
              </div>
            </div>
            <button className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-full text-[9px] font-black uppercase tracking-widest transition-all active:scale-95">
              Bayar Cicilan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Ledger;
