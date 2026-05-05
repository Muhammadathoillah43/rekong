import { useState, useEffect } from 'react';
import { auth, database } from '../firebaseConfig'; 
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth'; 
import { ref, onValue, update, serverTimestamp } from 'firebase/database';
import { getTenantPath } from '../constants/paths';

export const useTeam = (user) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // 📝 Hapus 'username', ganti jadi 'email'
  const [formData, setFormData] = useState({
    email: '', password: '', fullName: '', role: 'KASIR', status: 'AKTIF'
  });

  useEffect(() => {
    const unsub = onValue(ref(database, getTenantPath('Team_Members')), (s) => {
      if (s.exists()) setMembers(Object.keys(s.val()).map(k => ({ id: k, ...s.val()[k] })));
      else setMembers([]);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleAddMember = async () => {
    if (!formData.email || !formData.password || !formData.fullName) return alert("Harap isi semua kolom!");
    
    // Validasi format email dasar
    if (!formData.email.includes('@')) return alert("Gunakan format email yang valid (contoh: budi@gmail.com)!");

    const companyCode = user?.companyCode || 'rekong-e0790';
    const cleanEmail = formData.email.toLowerCase().trim();

    setIsProcessing(true);
    try {
      // 1. BUAT AKUN DI FIREBASE AUTH
      const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, formData.password);
      const newUserId = userCredential.user.uid;

      // 2. KIRIM EMAIL VERIFIKASI KE GMAIL KARYAWAN
      await sendEmailVerification(userCredential.user);

      // 3. SIMPAN KE DATABASE
      const newMember = {
        email: cleanEmail, fullName: formData.fullName.toUpperCase(),
        role: formData.role, status: 'MENUNGGU_VERIFIKASI', companyCode,
        createdAt: serverTimestamp(), lastLogin: '-'
      };

      const updates = {};
      updates[`Users/${newUserId}`] = {
         nama: formData.fullName.toUpperCase(), email: cleanEmail,
         role: formData.role, company_code: companyCode, status: 'MENUNGGU_VERIFIKASI'
      };
      updates[getTenantPath(`Team_Members/${newUserId}`)] = newMember;

      await update(ref(database), updates);
      
      alert(`✅ BERHASIL!\nSistem telah mengirimkan Link Verifikasi ke ${cleanEmail}.\n\nKaryawan WAJIB mengklik link tersebut sebelum bisa login. Demi keamanan, Anda (Owner) akan di-logout sekarang. Silakan login kembali.`);
      
      setFormData({ email: '', password: '', fullName: '', role: 'KASIR', status: 'AKTIF' });
      setIsSheetOpen(false);

      // 4. KELUARKAN AKUN KARYAWAN DARI HP OWNER (Firebase Default Behavior)
      await signOut(auth);

    } catch (e) {
      if (e.code === 'auth/email-already-in-use') alert("❌ Email ini sudah terdaftar!");
      else if (e.code === 'auth/weak-password') alert("❌ Password minimal 6 karakter!");
      else alert(`❌ Gagal: ${e.message}`);
    } finally { setIsProcessing(false); }
  };

  const toggleMemberStatus = async (memberId, currentStatus) => {
    const newStatus = currentStatus === 'AKTIF' ? 'OFF' : 'AKTIF';
    try {
      const updates = {};
      updates[getTenantPath(`Team_Members/${memberId}/status`)] = newStatus;
      updates[`Users/${memberId}/status`] = newStatus;
      await update(ref(database), updates);
    } catch (e) { alert("Gagal mengubah status!"); }
  };

  
const updateCustomPermissions = async (memberId, granularPermissions) => {
  try {
    const updates = {};
    // Simpan data granular (Contoh: { pelanggan: ['read', 'create'], pos: ['read'] })
    updates[`Users/${memberId}/custom_granular_permissions`] = granularPermissions;
    updates[getTenantPath(`Team_Members/${memberId}/custom_granular_permissions`)] = granularPermissions;
    
    await update(ref(database), updates);
    alert("✅ OTORISASI VIP BERHASIL! Izin spesifik akun ini telah diperbarui.");
  } catch (e) { alert("Gagal: " + e.message); }
};

  return {
    members, loading, isSheetOpen, setIsSheetOpen, formData, setFormData, handleAddMember, isProcessing,
    toggleMemberStatus, updateCustomPermissions
  };
};
