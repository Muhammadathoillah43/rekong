import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue, push, serverTimestamp, update } from 'firebase/database';
export const usePayroll = () => {
  const [employees, setEmployees] = useState([]);
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  useEffect(() => {
    const unsubEmployees = onValue(ref(database, 'Users'), (snap) => {
      const data = snap.val() || {};
      setEmployees(Object.keys(data).map(k => ({ uid: k, ...data[k] })));
    }, (error) => {
      alert("Gagal memuat data karyawan: " + error.message);
    });
    const unsubPayroll = onValue(ref(database, 'Finance/Payroll'), (snap) => {
      const data = snap.val() || {};
      setPayrollHistory(Object.keys(data).map(k => ({ id: k, ...data[k] })).reverse());
    }, (error) => {
      alert("Gagal memuat riwayat gaji: " + error.message);
    });
    return () => { unsubEmployees(); unsubPayroll(); };
  }, []);
  const paySalary = async (employee, amount, bonus) => {
    setIsProcessing(true);
    const newRef = push(ref(database, 'Finance/Payroll'));
    const updates = {};
    updates[`Finance/Payroll/${newRef.key}`] = { uid: employee.uid, nama: employee.nama, role: employee.role, nominalGaji: Number(amount), bonus: Number(bonus), total: Number(amount) + Number(bonus), tanggal: serverTimestamp() };
    try { await update(ref(database), updates); setIsProcessing(false); return true; } 
    catch (err) { alert(err.message); setIsProcessing(false); return false; }
  };
  return { employees, payrollHistory, paySalary, isProcessing };
};
