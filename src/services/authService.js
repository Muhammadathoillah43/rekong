import { auth, database } from "../firebaseConfig"; // ✅ FIX 1: 'import' huruf kecil
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  signOut 
} from "firebase/auth";
import { ref, update, get, serverTimestamp } from "firebase/database";

// ==========================================
// 🔐 1. MODUL OTENTIKASI (FIREBASE AUTH)
// ==========================================

export const loginUser = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

export const logoutUser = async () => {
  return await signOut(auth);
};

export const resetPassword = async (email) => {
  return await sendPasswordResetEmail(auth, email);
};

export const registerUser = async ({ email, password }) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user);
  return userCredential.user;
};

// ==========================================
// 🏢 2. MODUL WORKSPACE & MULTI-TENANT
// ==========================================

const generateWorkspaceCode = (uid) => {
  const shortUid = uid.slice(0, 4).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const time = Date.now().toString().slice(-4);
  return `OM-${shortUid}${time}${rand}`;
};

// ✅ BUAT PROFIL USER + WORKSPACE PERTAMA (ATOMIC WRITE SPESIFIK)
export const createUserProfile = async (user, data) => {
  if (!user?.uid) throw new Error("User tidak valid");

  const companyCode = generateWorkspaceCode(user.uid);

  const updates = {};
  
  // 1. Simpan Data User
  updates[`Users/${user.uid}`] = {
    uid: user.uid,
    email: user.email || "",
    nama: (data.nama || "").toUpperCase(),
    role: "OWNER",
    active_workspace: companyCode,
    workspaces: {
      [companyCode]: true,
    },
    createdAt: serverTimestamp(),
  };

  // ✅ FIX 2: Kita pecah pengirimannya ke kamar spesifik agar lolos Gembok Rules!
  updates[`Workspaces/${companyCode}/owner`] = user.uid;
  
  updates[`Workspaces/${companyCode}/Settings`] = {
    name: (data.perusahaan || "").toUpperCase(),
    alamat: data.alamat || "",
    whatsapp: data.whatsapp || "",
    tipe_bisnis: "RETAIL",
    createdAt: serverTimestamp(),
  };
  
  updates[`Workspaces/${companyCode}/employees/${user.uid}`] = true;
  updates[`Workspaces/${companyCode}/Data/initialized`] = true;

  // Eksekusi Atomic (Berhasil semua atau gagal semua)
  await update(ref(database), updates);

  return companyCode;
};

// ✅ BUAT WORKSPACE BARU (EXPANSI BISNIS)
export const createNewWorkspace = async (userUid, data) => {
  if (!userUid) throw new Error("User UID kosong");

  const userSnap = await get(ref(database, `Users/${userUid}`));
  if (!userSnap.exists()) {
    throw new Error("User profile belum ada di database");
  }

  const newCode = generateWorkspaceCode(userUid);

  const updates = {};
  
  // Dipecah ke kamar spesifik agar lolos Gembok Rules
  updates[`Workspaces/${newCode}/owner`] = userUid;
  
  updates[`Workspaces/${newCode}/Settings`] = {
    name: (data.perusahaan || "").toUpperCase(),
    alamat: data.alamat || "",
    whatsapp: data.whatsapp || "",
    tipe_bisnis: data.tipeBisnis || "RETAIL",
    createdAt: serverTimestamp(),
  };
  
  updates[`Workspaces/${newCode}/employees/${userUid}`] = true;
  updates[`Workspaces/${newCode}/Data/initialized`] = true;

  // Update profil user
  updates[`Users/${userUid}/workspaces/${newCode}`] = true;
  updates[`Users/${userUid}/active_workspace`] = newCode; 

  await update(ref(database), updates);

  return newCode;
};

// ✅ SWITCH ACTIVE WORKSPACE
export const switchActiveWorkspace = async (userUid, workspaceCode) => {
  if (!userUid || !workspaceCode) throw new Error("Data tidak lengkap");

  const accessSnap = await get(ref(database, `Users/${userUid}/workspaces/${workspaceCode}`));
  if (!accessSnap.exists() || accessSnap.val() !== true) {
    throw new Error("Akses ditolak: Anda tidak terdaftar di terminal ini.");
  }

  await update(ref(database, `Users/${userUid}`), {
    active_workspace: workspaceCode,
  });

  return true;
};

// ✅ AMBIL DETAIL WORKSPACE
export const getWorkspaceDetails = async (workspaceId) => {
  const snapshot = await get(ref(database, `Workspaces/${workspaceId}/Settings`));
  return snapshot.exists() ? snapshot.val() : null;
};
