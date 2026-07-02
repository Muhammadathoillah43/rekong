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

    const unsubs = [];

    // 1. VIP per-user permissions
    const vipRef = ref(database, `Users/${user.uid}/custom_granular_permissions/${menuId}`);
    const unsubVip = onValue(vipRef, (vipSnap) => {
      if (vipSnap.exists()) {
        const finalArray = vipSnap.val();
        if (Array.isArray(finalArray)) {
          setPerms({
            read: finalArray.includes('read'),
            create: finalArray.includes('create'),
            update: finalArray.includes('update'),
            delete: finalArray.includes('delete'),
          });
          return;
        }
      }

      // 2. Global role permissions (only if no VIP override)
      const globalRef = ref(database, getTenantPath(`Company_Settings/permissions/${userRole}/${menuId}`));
      const unsubGlobal = onValue(globalRef, (globalSnap) => {
        const finalArray = globalSnap.exists() ? globalSnap.val() : ['read'];
        const arr = Array.isArray(finalArray) ? finalArray : ['read'];
        setPerms({
          read: arr.includes('read'),
          create: arr.includes('create'),
          update: arr.includes('update'),
          delete: arr.includes('delete'),
        });
      });
      unsubs.push(unsubGlobal);
    });
    unsubs.push(unsubVip);

    return () => unsubs.forEach((fn) => fn());
  }, [userRole, menuId]);

  return perms;
};
