import React from 'react';
import { useOpex } from '../hooks/useOpex';
import OpexForm from '../components/OpexForm';
import OpexList from '../components/OpexList';
const Opex = ({ userRole, userData }) => {
  const { requests, submitRequest, approveRequest, isProcessing } = useOpex();
  const canApprove = userRole === 'OWNER' || userRole === 'ADMIN_FINANCE' || userData?.permissions?.approveOpex === true;
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-700">
      <div className="space-y-1"><h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">Operational Expense</h1></div>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <OpexForm onSubmit={submitRequest} isProcessing={isProcessing} />
        <OpexList data={requests} onApprove={approveRequest} isAdmin={canApprove} />
      </div>
    </div>
  );
};
export default Opex;
