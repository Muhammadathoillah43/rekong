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

    const companyCode = localStorage.getItem('company_code');
    if (!companyCode) {
      setPerms({ read: true, create: false, update: false, delete: false });
      return;
    }

    const unsubUser = onValue(ref(database, `Users/${user.uid}`), (userSnap) => {
       const userData = userSnap.exists() ? userSnap.val() : null;
       const vipPerms = userData?.custom_granular_permissions?.[menuId];

       if (vipPerms) {
         setPerms({
            read: vipPerms.includes('read'),
            create: vipPerms.includes('create'),
            update: vipPerms.includes('update'),
            delete: vipPerms.includes('delete')
         });
         return;
       }

       const settingsRef = ref(database, getTenantPath('Company_Settings/permissions'));
       onValue(settingsRef, (settingsSnap) => {
         const globalPerms = settingsSnap.exists() ? settingsSnap.val()?.[userRole]?.[menuId] : null;
         const finalArray = globalPerms || ['read'];
         setPerms({
            read: finalArray.includes('read'),
            create: finalArray.includes('create'),
            update: finalArray.includes('update'),
            delete: finalArray.includes('delete')
         });
       }, (error) => {
         console.error("Gagal memuat izin global:", error.message);
         setPerms({ read: true, create: false, update: false, delete: false });
       });
    }, (error) => {
       console.error("Gagal memuat izin user:", error.message);
       setPerms({ read: true, create: false, update: false, delete: false });
    });

    return () => unsubUser();
  }, [userRole, menuId]);

  return perms;
};
