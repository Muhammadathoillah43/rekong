import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, push, serverTimestamp, update } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const usePayroll = () => {
  const [employees, setEmployees] = useState([]);
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const companyCode = localStorage.getItem('company_code');

  useEffect(() => {
    if (!companyCode) return;

    const unsubTeam = onValue(ref(database, getTenantPath('Team_Members')), (snap) => {
      const data = snap.val() || {};
      setEmployees(Object.keys(data).map(k => ({ uid: k, ...data[k] })));
    });
    const unsubPayroll = onValue(ref(database, getTenantPath('Finance/Payroll')), (snap) => {
      const data = snap.val() || {};
      setPayrollHistory(Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse());
    });
    return () => { unsubTeam(); unsubPayroll(); };
  }, [companyCode]);

  const paySalary = async (employee, amount, bonus) => {
    if (!companyCode) return false;
    setIsProcessing(true);
    const payrollPath = getTenantPath('Finance/Payroll');
    const newRef = push(ref(database, payrollPath));
    const updates = {};
    updates[`${payrollPath}/${newRef.key}`] = { uid: employee.uid, nama: employee.nama, role: employee.role, nominalGaji: Number(amount), bonus: Number(bonus), total: Number(amount) + Number(bonus), tanggal: serverTimestamp() };
    try { await update(ref(database), updates); setIsProcessing(false); return true; } 
    catch (err) { alert(err.message); setIsProcessing(false); return false; }
  };
  return { employees, payrollHistory, paySalary, isProcessing };
};
