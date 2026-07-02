import { useState, useEffect } from 'react';
import { database } from '../firebaseConfig';
import { ref, onValue } from 'firebase/database';

/**
 * Convert a Firebase Realtime Database snapshot into an array of objects,
 * each containing its key as `id`.
 */
export const snapshotToArray = (snapshot) => {
  if (!snapshot.exists()) return [];
  const val = snapshot.val();
  return Object.keys(val).map((key) => ({ id: key, ...val[key] }));
};

/**
 * Hook that subscribes to a Firebase Realtime Database path and returns
 * the data as an array (via snapshotToArray).
 *
 * @param {string|null} path  - Database path to subscribe to (null skips subscription)
 * @param {object}      opts
 * @param {function}    opts.transform - Post-process the array (e.g. sort, filter)
 */
export const useFirebaseList = (path, { transform } = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!path) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsub = onValue(ref(database, path), (snapshot) => {
      let list = snapshotToArray(snapshot);
      if (transform) list = transform(list);
      setData(list);
      setLoading(false);
    });

    return () => unsub();
  }, [path]); // transform intentionally excluded — should be stable

  return { data, loading };
};

/**
 * Return the current company / workspace code from localStorage.
 */
export const getCompanyCode = () => localStorage.getItem('company_code') || '';

/**
 * Build a workspace-scoped data path.
 *   workspacePath('Products')  =>  'Workspaces/<code>/Data/Products'
 */
export const workspacePath = (subPath) => {
  const code = getCompanyCode();
  if (!code) return null;
  return `Workspaces/${code}/Data/${subPath}`;
};

/**
 * Hook that returns the company code from localStorage.
 * Re-reads on mount so it stays in sync with AuthContext's setTenantId calls.
 */
export const useCompanyCode = () => {
  const [code] = useState(() => getCompanyCode());
  return code;
};
