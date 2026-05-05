import React, { useState } from 'react';
import { Plus } from 'phosphor-react';
const CapitalForm = ({ onInject, isProcessing }) => {
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await onInject(amount, source || 'INJEKSI MODAL');
    if (success) { setAmount(''); setSource(''); }
  };
  return (
    <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-[2rem] space-y-6">
      <div className="flex items-center gap-3 text-gold-500 font-black"><Plus size={20} weight="bold" /><h2 className="uppercase tracking-widest text-[10px]">Authorize Injection</h2></div>
      <div className="space-y-4">
        <input type="text" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} className="w-full bg-transparent border-b border-zinc-800 py-2 px-1 text-white outline-none focus:border-gold-500 text-lg font-black" placeholder="Nominal (Rp)" />
        <input type="text" value={source} onChange={(e) => setSource(e.target.value)} className="w-full bg-transparent border-b border-zinc-800 py-2 px-1 text-white outline-none focus:border-gold-500 uppercase text-xs font-bold" placeholder="Sumber Dana" />
        <button onClick={handleSubmit} disabled={isProcessing} className="w-full bg-gold-500 text-black font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest active:scale-95 transition-all">{isProcessing ? 'Deploying...' : 'Execute Injection'}</button>
      </div>
    </div>
  );
};
export default CapitalForm;
