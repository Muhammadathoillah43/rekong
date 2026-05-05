import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { auth, database } from '../firebaseConfig';
import { getTenantPath } from '../constants/paths';

export const usePermission = (userRole, menuId) => {
  const [perms, setPerms] = useState({ read: false, create: false, update: false, delete: false });

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    if (userRole === 'OWNER') {
      setPerms({ read: true, create: true, update: true, delete: true });
      return;
    }

    // 🚀 MONITORING IZIN REAL-TIME ( VIP + GLOBAL )
    const unsub = onValue(ref(database), (snapshot) => {
       if (!snapshot.exists()) return;
       
       const allData = snapshot.val();
       const userData = allData.Users?.[user.uid];
       const companySettings = allData[userData?.company_code || 'rekong-e0790']?.Company_Settings;

       // 1. CEK PRIORITAS: IZIN KHUSUS VIP (Override)
       const vipPerms = userData?.custom_granular_permissions?.[menuId];
       
       // 2. CEK SECONDARY: IZIN DIVISI GLOBAL
       const globalPerms = companySettings?.permissions?.[userRole]?.[menuId];

       // Gunakan VIP jika ada, jika tidak pakai Global, jika tidak ada semua maka READ-ONLY
       const finalArray = vipPerms || globalPerms || ['read'];

       setPerms({
          read: finalArray.includes('read'),
          create: finalArray.includes('create'),
          update: finalArray.includes('update'),
          delete: finalArray.includes('delete')
       });
    });

    return () => unsub();
  }, [userRole, menuId]);

  return perms;
};
