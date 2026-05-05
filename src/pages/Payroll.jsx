import React from 'react';
import { usePayroll } from '../hooks/usePayroll';
import PayrollForm from '../components/PayrollForm';
import PayrollHistory from '../components/PayrollHistory';
import { UsersThree } from 'phosphor-react';
const Payroll = () => {
  const { employees, payrollHistory, paySalary, isProcessing } = usePayroll();
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-700">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase flex items-center gap-3">
          Payroll System <UsersThree size={32} className="text-gold-500" weight="fill" />
        </h1>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <PayrollForm employees={employees} onPay={paySalary} isProcessing={isProcessing} />
        <PayrollHistory history={payrollHistory} />
      </div>
    </div>
  );
};
export default Payroll;
