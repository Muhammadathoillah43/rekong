import React, { createContext, useContext, useState, useEffect } from "react"; //  Wajib huruf kecil 'import'
import { auth } from "../firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { getUserData } from "../services/userService";
import { setTenantId } from "../constants/paths";

// 1. Ciptakan Ruang Data Global
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      try {
        if (currentUser) {
          // Ambil data profil dari database (Users/uid)
          const data = await getUserData(currentUser.uid);
          
          if (data) {
            //  LOGIKA MULTI-TENANT: Sinkronkan Path Database
            const activeWS = data.active_workspace || localStorage.getItem('company_code');
            
            if (activeWS) {
              setTenantId(activeWS);
              localStorage.setItem('company_code', activeWS);
            }
            
            setUserData(data);
            setUser(currentUser);
          } else {
            // Skenario User baru daftar tapi data belum masuk DB
            setUser(currentUser);
            setUserData(null);
          }
        } else {
          setUser(null);
          setUserData(null);
        }
      } catch (error) {
        console.error("AuthContext Sync Error:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

//  2. HOOK SAKTI
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext harus digunakan di dalam AuthProvider");
  }
  return context;
};
