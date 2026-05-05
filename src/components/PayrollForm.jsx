import React, { useState } from 'react';
import { Money } from 'phosphor-react';
const PayrollForm = ({ employees, onPay, isProcessing }) => {
  const [selectedIdx, setSelectedIdx] = useState('');
  const [salary, setSalary] = useState('');
  const [bonus, setBonus] = useState('0');
  const handleExecute = async () => {
    if(!selectedIdx || !salary) return alert("Pilih staf & nominal!");
    const success = await onPay(employees[selectedIdx], salary, bonus);
    if(success) { setSalary(''); setBonus('0'); }
  };
  return (
    <div className="bg-zinc-950/50 border border-zinc-900 p-6 rounded-[2rem] space-y-6">
      <div className="flex items-center gap-3 text-gold-500 font-black"><Money size={24} weight="fill" /><h2 className="uppercase tracking-widest text-[10px]">Execute Compensation</h2></div>
      <div className="space-y-4">
        <select onChange={e => setSelectedIdx(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 px-3 text-white text-[10px] font-black uppercase outline-none focus:border-gold-500">
          <option value="">-- SELECT STAFF --</option>
          {employees.map((emp, i) => (<option key={emp.uid} value={i}>{emp.nama} ({emp.role})</option>))}
        </select>
        <div className="grid grid-cols-2 gap-4">
          <input type="text" value={salary} onChange={e => setSalary(e.target.value.replace(/\D/g, ''))} className="w-full bg-transparent border-b border-zinc-800 py-2 text-white outline-none focus:border-gold-500 text-lg font-black" placeholder="Base Salary" />
          <input type="text" value={bonus} onChange={e => setBonus(e.target.value.replace(/\D/g, ''))} className="w-full bg-transparent border-b border-zinc-800 py-2 text-white outline-none focus:border-gold-500 text-lg font-black" placeholder="Bonus" />
        </div>
        <button onClick={handleExecute} disabled={isProcessing} className="w-full bg-gold-500 text-black font-black py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">{isProcessing ? 'AUTHORIZING...' : 'Deploy Payment'}</button>
      </div>
    </div>
  );
};
export default PayrollForm;
