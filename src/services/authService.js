import { auth, database } from "../firebaseConfig";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  signOut 
} from "firebase/auth";
import { ref, set, serverTimestamp, update, get } from "firebase/database";

//  1. MASUK KE SISTEM
export const loginUser = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

//  2. KELUAR DARI SISTEM
export const logoutUser = async () => {
  return await signOut(auth);
};

//  3. RESET PASSWORD
export const resetPassword = async (email) => {
  return await sendPasswordResetEmail(auth, email);
};

//  4. DAFTARKAN AKUN BARU
export const registerUser = async ({ email, password }) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user);
  return userCredential.user;
};

//  5. BUAT PROFIL & WORKSPACE PERTAMA (Saat Daftar Baru)
export const createUserProfile = async (user, data) => {
  const companyCode = `OM-${user.uid.slice(0, 6).toUpperCase()}`;

  await set(ref(database, "Workspaces/" + companyCode), {
    owner: user.uid,
    name: data.perusahaan.toUpperCase(),
    alamat: data.alamat || "",
    whatsapp: data.whatsapp || "",
    tipe_bisnis: "RETAIL", //  Default bisnis pertama kali daftar adalah RETAIL/Grosir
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

//  6. FUNGSI EKSPANSI BISNIS (Tambah Workspace Baru dengan Tipe Bisnis)
export const createNewWorkspace = async (userUid, data) => {
  const newCode = `OM-${userUid.slice(0, 3)}${Date.now().toString().slice(-4)}`.toUpperCase();

  await set(ref(database, "Workspaces/" + newCode), {
    owner: userUid,
    name: data.perusahaan.toUpperCase(),
    alamat: data.alamat || "",
    whatsapp: data.whatsapp || "",
    tipe_bisnis: data.tipeBisnis || "RETAIL", //  INI KUNCI BUNGLON-NYA (Menangkap dari UI Switcher)
    createdAt: serverTimestamp(),
  });

  await set(ref(database, `Users/${userUid}/workspaces/${newCode}`), true);

  return newCode;
};

//  7. FUNGSI PINDAH TERMINAL (Workspace Switcher)
export const switchActiveWorkspace = async (uid, workspaceId) => {
  try {
    await update(ref(database, `Users/${uid}`), {
      active_workspace: workspaceId
    });
    return true;
  } catch (error) {
    throw new Error("Gagal melakukan enkripsi perpindahan terminal.");
  }
};

//  8. FUNGSI AMBIL DETAIL BISNIS (Untuk Tipe Bisnis di Dashboard)
export const getWorkspaceDetails = async (workspaceId) => {
  const snapshot = await get(ref(database, `Workspaces/${workspaceId}`));
  return snapshot.exists() ? snapshot.val() : null;
};
