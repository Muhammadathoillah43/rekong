import React, { createContext, useContext, useState, useEffect } from "react";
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
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      setAuthError(null);
      try {
        if (currentUser) {
          
          // 🛑 GEMBOK ANTI-BYPASS VERIFIKASI EMAIL
          if (!currentUser.emailVerified) {
            console.warn("Akses ditahan: Email belum diverifikasi.");
            setUser(null);
            setUserData(null);
            return; 
          }

          // 🚀 SOLUSI BLANK: Menggunakan nama 'userProfile' agar tidak korslet!
          const userProfile = await getUserData(currentUser.uid);
          
          if (userProfile) {
            // LOGIKA MULTI-TENANT
            const activeWS = userProfile.active_workspace || localStorage.getItem('company_code');
            
            if (activeWS) {
              setTenantId(activeWS);
              localStorage.setItem('company_code', activeWS);
            }
            
            setUserData(userProfile); // Memasukkan data ke sistem
            setUser(currentUser); // Membuka pintu ke Dashboard
          } else {
            // Skenario langka: User ada, tapi profil belum turun dari database
            setUser(currentUser);
            setUserData(null);
          }
        } else {
          setUser(null);
          setUserData(null);
        }
      } catch (error) {
        console.error("AuthContext Sync Error:", error);
        setAuthError(error.message);
        setUser(null);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, loading, authError }}>
      {children}
    </AuthContext.Provider>
  );
};

// 🚀 2. HOOK SAKTI
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext harus digunakan di dalam AuthProvider");
  }
  return context;
};
