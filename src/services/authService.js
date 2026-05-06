import { auth, database } from "../firebaseConfig"; 
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  signOut 
} from "firebase/auth";
import { ref, set, serverTimestamp, update, get } from "firebase/database";

export const loginUser = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

export const logoutUser = async () => {
  return await signOut(auth);
};

export const registerUser = async ({ email, password }) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user);
  return userCredential.user;
};

// UNTUK PENDAFTARAN AWAL
export const createUserProfile = async (user, data) => {
  const companyCode = `OM-${user.uid.slice(0, 6).toUpperCase()}`;
  await set(ref(database, "Workspaces/" + companyCode), {
    owner: user.uid,
    name: data.perusahaan.toUpperCase(),
    tipe_bisnis: "RETAIL",
    createdAt: serverTimestamp(),
  });
  await set(ref(database, "Users/" + user.uid), {
    uid: user.uid,
    email: user.email,
    nama: data.nama.toUpperCase(),
    role: "OWNER",
    active_workspace: companyCode, 
    workspaces: { [companyCode]: true },
    createdAt: serverTimestamp(),
  });
  return companyCode;
};

// UNTUK TAMBAH TERMINAL BARU (EKSPANSI)
export const createNewWorkspace = async (userUid, data) => {
  const newCode = `OM-${userUid.slice(0, 3)}${Date.now().toString().slice(-4)}`.toUpperCase();
  await set(ref(database, "Workspaces/" + newCode), {
    owner: userUid,
    name: data.perusahaan.toUpperCase(),
    tipe_bisnis: data.tipeBisnis || "RETAIL",
    createdAt: serverTimestamp(),
  });
  await update(ref(database, `Users/${userUid}/workspaces`), { [newCode]: true });
  return newCode;
};

export const switchActiveWorkspace = async (uid, workspaceId) => {
  return update(ref(database, `Users/${uid}`), { active_workspace: workspaceId });
};

export const getWorkspaceDetails = async (workspaceId) => {
  const snapshot = await get(ref(database, `Workspaces/${workspaceId}`));
  return snapshot.exists() ? snapshot.val() : null;
};
