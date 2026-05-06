import { auth, database } from "../firebaseConfig"; 
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  signOut 
} from "firebase/auth";
import { ref, set, serverTimestamp, update, get } from "firebase/database";

// ✅ 1. MASUK KE SISTEM (FULL GMAIL)
export const loginUser = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

// ✅ 2. KELUAR DARI SISTEM
export const logoutUser = async () => {
  return await signOut(auth);
};

// ✅ 3. RESET PASSWORD
export const resetPassword = async (email) => {
  return await sendPasswordResetEmail(auth, email);
};

// ✅ 4. DAFTARKAN AKUN BARU
export const registerUser = async ({ email, password }) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user);
  return userCredential.user;
};

// ✅ 5. BUAT PROFIL & WORKSPACE PERTAMA
export const createUserProfile = async (user, data) => {
  const companyCode = `OM-${user.uid.slice(0, 6).toUpperCase()}`;

  await set(ref(database, "Workspaces/" + companyCode), {
    owner: user.uid,
    name: data.perusahaan.toUpperCase(),
    alamat: data.alamat || "",
    whatsapp: data.whatsapp || "",
    tipe_bisnis: "RETAIL",
    createdAt: serverTimestamp(),
  });

  await set(ref(database, "Users/" + user.uid), {
    uid: user.uid,
    email: user.email,
    nama: data.nama.toUpperCase(),
    role: "OWNER",
    active_workspace: companyCode, 
    workspaces: {
      [companyCode]: true 
    },
    createdAt: serverTimestamp(),
  });

  return companyCode;
};

// ✅ 6. FUNGSI PINDAH TERMINAL
export const switchActiveWorkspace = async (uid, workspaceId) => {
  return update(ref(database, `Users/${uid}`), {
    active_workspace: workspaceId
  });
};

// ✅ 7. FUNGSI AMBIL DETAIL BISNIS
export const getWorkspaceDetails = async (workspaceId) => {
  const snapshot = await get(ref(database, `Workspaces/${workspaceId}`));
  return snapshot.exists() ? snapshot.val() : null;
};
